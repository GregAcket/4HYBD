#!/bin/bash
# Seed Snapshoot — 20 users, bios, locations, contacts, DMs, groups, messages, stories
# Requires: curl, jq, docker
# Usage: ./seed.sh [base_url]  (default: http://localhost:8080)

set -e

BASE_URL="${1:-http://localhost:8080}"
PASSWORD="Motdepasse-1"
SQL_CONTAINER="4hybd_snapshoot-sqlserver-1"
SQL_PASSWORD="ca7f73e3-2dc5-4c23-ae30-cc707be69045"

echo "==> Seed démarré sur $BASE_URL"
echo ""

# ─────────────────────────────────────────────────────────────────────────────
# 0. Nettoyage des bases (ordre respectant les FK)
# ─────────────────────────────────────────────────────────────────────────────

sqlcmd() {
  docker exec "$SQL_CONTAINER" /opt/mssql-tools18/bin/sqlcmd \
    -S localhost -U sa -P "$SQL_PASSWORD" -C -Q "$1" > /dev/null 2>&1
}

echo "==> 0/6  Nettoyage des bases..."

sqlcmd "DELETE FROM MessagingDb.dbo.MessageReadReceipts"
sqlcmd "DELETE FROM MessagingDb.dbo.Messages"
sqlcmd "DELETE FROM MessagingDb.dbo.ConversationParticipants"
sqlcmd "DELETE FROM MessagingDb.dbo.Conversations"
sqlcmd "DELETE FROM MessagingDb.dbo.Contacts"
sqlcmd "DELETE FROM UserDb.dbo.Users"
sqlcmd "DELETE FROM AuthDb.dbo.Users"

# Nettoyage Redis (stories)
REDIS_CONTAINER=$(docker ps --format "{{.Names}}" | grep -i redis | head -1)
if [ -n "$REDIS_CONTAINER" ]; then
  docker exec "$REDIS_CONTAINER" redis-cli FLUSHALL > /dev/null 2>&1 || true
  echo "  Redis flushed ($REDIS_CONTAINER)"
fi

echo "  Bases nettoyées ✓"
echo ""

# ─────────────────────────────────────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────────────────────────────────────

register() {
  local email=$1 pseudo=$2
  curl -sf -X POST "$BASE_URL/api/auth/register" \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$email\",\"password\":\"$PASSWORD\",\"pseudo\":\"$pseudo\"}" > /dev/null 2>&1 || true
  echo "  registered $email"
}

login() {
  local email=$1
  curl -sf -X POST "$BASE_URL/api/auth/login" \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$email\",\"password\":\"$PASSWORD\"}" | jq -r '.accessToken'
}

uid_from_token() {
  local token=$1
  local payload
  payload=$(echo "$token" | cut -d'.' -f2)
  local mod=$(( ${#payload} % 4 ))
  if [ $mod -ne 0 ]; then payload="${payload}$(printf '=%.0s' $(seq 1 $(( 4 - mod ))))"; fi
  echo "$payload" | tr '_-' '/+' | base64 -d 2>/dev/null | jq -r '.sub'
}

update_profile() {
  local token=$1 uid=$2 bio=$3 location=$4
  curl -sf -X PATCH "$BASE_URL/api/users/$uid" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $token" \
    -d "{\"bio\":\"$bio\",\"location\":\"$location\"}" > /dev/null 2>&1 || true
}

add_contact() {
  local token=$1 contact_uid=$2
  curl -sf -X POST "$BASE_URL/api/contacts" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $token" \
    -d "{\"contactId\":\"$contact_uid\"}" > /dev/null 2>&1 || true
}

accept_contact() {
  # token = recipient, requester_uid = celui qui a envoyé la demande
  local token=$1 requester_uid=$2
  curl -sf -X PATCH "$BASE_URL/api/contacts/$requester_uid" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $token" \
    -d '{"status":"Accepted"}' > /dev/null 2>&1 || true
}

create_dm() {
  local token=$1 other_uid=$2
  curl -sf -X POST "$BASE_URL/api/conversations" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $token" \
    -d "{\"participantIds\":[\"$other_uid\"]}" | jq -r '.id'
}

create_group() {
  local token=$1 name=$2; shift 2
  local parts_json
  parts_json=$(printf '"%s",' "$@"); parts_json="[${parts_json%,}]"
  curl -sf -X POST "$BASE_URL/api/conversations" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $token" \
    -d "{\"name\":\"$name\",\"participantIds\":$parts_json}" | jq -r '.id'
}

create_story() {
  local token=$1 pseudo=$2 lat=$3 lng=$4 caption=$5 img_n=$6
  curl -sf -X POST "$BASE_URL/api/stories" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $token" \
    -d "{\"media_url\":\"https://picsum.photos/seed/$img_n/400/700\",\"media_type\":\"image\",\"caption\":\"$caption\",\"author_pseudo\":\"$pseudo\",\"lat\":$lat,\"lng\":$lng}" > /dev/null 2>&1 || true
}

sql_msg() {
  local conv_id=$1 sender_uid=$2 content=$3
  local escaped; escaped=$(echo "$content" | sed "s/'/''/g")
  sqlcmd "INSERT INTO MessagingDb.dbo.Messages (Id,ConversationId,SenderId,Type,Content,MediaUrl,CreatedAt) \
     VALUES (NEWID(),'$conv_id','$sender_uid',0,'$escaped',NULL,GETUTCDATE())"
  sleep 0.05
}

make_friends() {
  local i=$1 j=$2
  add_contact "${T[$i]}" "${U[$j]}"
  sleep 0.1
  accept_contact "${T[$j]}" "${U[$i]}"
  echo "  ${NAMES[$i]} ↔ ${NAMES[$j]}"
}

# ─────────────────────────────────────────────────────────────────────────────
# 1. Inscription des 20 utilisateurs
# ─────────────────────────────────────────────────────────────────────────────

echo "==> 1/6  Inscription..."

EMAILS=(
  "alice@gmail.com" "baptiste@gmail.com" "camille@gmail.com" "damien@gmail.com"
  "emma@gmail.com"  "florian@gmail.com"  "giulia@gmail.com"  "hugo@gmail.com"
  "ines@gmail.com"  "julien@gmail.com"   "kenza@gmail.com"   "luca@gmail.com"
  "marie@gmail.com" "nathan@gmail.com"   "oceane@gmail.com"  "pierre@gmail.com"
  "romain@gmail.com" "sarah@gmail.com"   "thomas@gmail.com"  "valentine@gmail.com"
)
NAMES=(Alice Baptiste Camille Damien Emma Florian Giulia Hugo Ines Julien
       Kenza Luca Marie Nathan Oceane Pierre Romain Sarah Thomas Valentine)

BIOS=(
  "Photographe amateur, amatrice de café ☕ | Paris"
  "Dev passionné, fan de musique 🎸 | Paris"
  "Culinaire & voyageuse 🌍 | Paris"
  "Gamer & ingénieur 🎮 | Lyon"
  "Artiste peintre, yoga lover 🎨 | Lyon"
  "Runner & coach sportif 🏃 | Lyon"
  "Chef italienne de coeur 🍕 | Marseille"
  "Baroudeur & photographe de rue 📸 | Marseille"
  "Étudiante en médecine, bookworm 📚 | Bordeaux"
  "Musicien jazz & professeur 🎷 | Bordeaux"
  "Designer UI/UX, passionnée de mode 💄 | Nice"
  "Surfeur & dev freelance 🏄 | Nice"
  "Biologiste & randonneuse 🌿 | Toulouse"
  "Journaliste sportif 📰 | Nantes"
  "Marine biologist, plongeuse 🤿 | Strasbourg"
  "Entrepreneur, amateur de vin 🍷 | Lille"
  "Architecte & cycliste 🚴 | Rennes"
  "Avocate & globe-trotteuse ✈️ | Montpellier"
  "Ingénieur en robotique 🤖 | Grenoble"
  "Sculptrice & prof d'art 🖼️ | Rouen"
)

LOCATIONS=(
  "Paris, France"      "Paris, France"      "Paris, France"
  "Lyon, France"       "Lyon, France"       "Lyon, France"
  "Marseille, France"  "Marseille, France"
  "Bordeaux, France"   "Bordeaux, France"
  "Nice, France"       "Nice, France"
  "Toulouse, France"   "Nantes, France"     "Strasbourg, France"
  "Lille, France"      "Rennes, France"     "Montpellier, France"
  "Grenoble, France"   "Rouen, France"
)

# Coordonnées — plusieurs villes pour tester discover (radius 30 km)
LATS=(48.8566 48.8738 48.8606 45.7640 45.7483 45.7820 43.2965 43.3050
      44.8378 44.8200 43.7102 43.7260 43.6047 47.2184 48.5734
      50.6292 48.1173 43.6108 45.1885 49.4432)
LNGS=(2.3522  2.2950  2.3376  4.8357  4.8453  4.8217  5.3698  5.3610
     -0.5792 -0.5900  7.2620  7.2748  1.4442 -1.5536  7.7521
      3.0573 -1.6778  3.8767  5.7245  1.0993)

for email in "${EMAILS[@]}"; do
  idx=$(( $(printf '%s\n' "${EMAILS[@]}" | grep -n "^$email$" | cut -d: -f1) - 1 ))
  register "$email" "${NAMES[$idx]}"
done

# ─────────────────────────────────────────────────────────────────────────────
# 2. Login — collecte des tokens et UIDs
# ─────────────────────────────────────────────────────────────────────────────

echo ""
echo "==> 2/6  Login..."

declare -A TOKENS_MAP UIDS_MAP
T=(); U=()

for email in "${EMAILS[@]}"; do
  tok=$(login "$email")
  uid=$(uid_from_token "$tok")
  TOKENS_MAP[$email]=$tok
  UIDS_MAP[$email]=$uid
  T+=("$tok")
  U+=("$uid")
  echo "  ${email%%@*}  uid=$uid"
done

# ─────────────────────────────────────────────────────────────────────────────
# 3. Mise à jour des profils (bio + location)
# ─────────────────────────────────────────────────────────────────────────────

echo ""
echo "==> 3/6  Profils (bio + localisation)..."

for i in "${!EMAILS[@]}"; do
  update_profile "${T[$i]}" "${U[$i]}" "${BIOS[$i]}" "${LOCATIONS[$i]}"
  echo "  ${NAMES[$i]}: ${LOCATIONS[$i]}"
done

# ─────────────────────────────────────────────────────────────────────────────
# 4. Contacts (bidirectionnels)
# ─────────────────────────────────────────────────────────────────────────────

echo ""
echo "==> 4/6  Contacts..."

make_friends  0  1  # Alice    ↔ Baptiste   (Paris)
make_friends  0  2  # Alice    ↔ Camille    (Paris)
make_friends  0  4  # Alice    ↔ Emma
make_friends  0  7  # Alice    ↔ Hugo
make_friends  0 17  # Alice    ↔ Sarah
make_friends  1  2  # Baptiste ↔ Camille    (Paris)
make_friends  1  5  # Baptiste ↔ Florian
make_friends  1  9  # Baptiste ↔ Julien
make_friends  1 16  # Baptiste ↔ Romain
make_friends  2  3  # Camille  ↔ Damien
make_friends  2  6  # Camille  ↔ Giulia
make_friends  2 12  # Camille  ↔ Marie
make_friends  3  4  # Damien   ↔ Emma       (Lyon)
make_friends  3  5  # Damien   ↔ Florian    (Lyon)
make_friends  3  8  # Damien   ↔ Ines
make_friends  3 15  # Damien   ↔ Pierre
make_friends  4  5  # Emma     ↔ Florian    (Lyon)
make_friends  4 11  # Emma     ↔ Luca
make_friends  4 19  # Emma     ↔ Valentine
make_friends  5  6  # Florian  ↔ Giulia
make_friends  5 13  # Florian  ↔ Nathan
make_friends  5 18  # Florian  ↔ Thomas
make_friends  6  7  # Giulia   ↔ Hugo       (Marseille)
make_friends  6 10  # Giulia   ↔ Kenza
make_friends  6 14  # Giulia   ↔ Oceane
make_friends  7  8  # Hugo     ↔ Ines
make_friends  7 16  # Hugo     ↔ Romain
make_friends  7 18  # Hugo     ↔ Thomas
make_friends  8  9  # Ines     ↔ Julien     (Bordeaux)
make_friends  8 12  # Ines     ↔ Marie
make_friends  9 10  # Julien   ↔ Kenza
make_friends  9 17  # Julien   ↔ Sarah
make_friends 10 11  # Kenza    ↔ Luca       (Nice)
make_friends 10 19  # Kenza    ↔ Valentine
make_friends 11 12  # Luca     ↔ Marie
make_friends 11 15  # Luca     ↔ Pierre
make_friends 12 13  # Marie    ↔ Nathan
make_friends 13 14  # Nathan   ↔ Oceane
make_friends 14 15  # Oceane   ↔ Pierre
make_friends 15 16  # Pierre   ↔ Romain
make_friends 16 17  # Romain   ↔ Sarah
make_friends 17 18  # Sarah    ↔ Thomas
make_friends 18 19  # Thomas   ↔ Valentine

# ─────────────────────────────────────────────────────────────────────────────
# 5. Conversations + messages
# ─────────────────────────────────────────────────────────────────────────────

echo ""
echo "==> 5/6  Conversations & messages..."

# ── DMs ──────────────────────────────────────────────────────────────────────

DM_AB=$(create_dm "${T[0]}" "${U[1]}"); echo "  DM Alice↔Baptiste      $DM_AB"
sql_msg "$DM_AB" "${U[0]}" "Salut Baptiste ! Dispo ce weekend ?"
sql_msg "$DM_AB" "${U[1]}" "Ouais carrément ! On fait quoi ?"
sql_msg "$DM_AB" "${U[0]}" "Balade à Montmartre puis restau ?"
sql_msg "$DM_AB" "${U[1]}" "Vendu ! Ce weekend ? 🎉"
sql_msg "$DM_AB" "${U[0]}" "Parfait, rendez-vous samedi 14h !"

DM_AE=$(create_dm "${T[0]}" "${U[4]}"); echo "  DM Alice↔Emma          $DM_AE"
sql_msg "$DM_AE" "${U[4]}" "Alice t'as vu le dernier épisode ?"
sql_msg "$DM_AE" "${U[0]}" "Oui !! J'en reviens pas de la fin 😱"
sql_msg "$DM_AE" "${U[4]}" "Je savais pas que ça allait partir dans ce sens"
sql_msg "$DM_AE" "${U[0]}" "On en parle demain ?"
sql_msg "$DM_AE" "${U[4]}" "Avec plaisir 😄"

DM_CG=$(create_dm "${T[2]}" "${U[6]}"); echo "  DM Camille↔Giulia      $DM_CG"
sql_msg "$DM_CG" "${U[2]}" "Giulia tu m'envoies la recette ?"
sql_msg "$DM_CG" "${U[6]}" "Bien sûr ! 250g de farine, 3 oeufs, huile d'olive..."
sql_msg "$DM_CG" "${U[2]}" "Merci trop cool 🙏"
sql_msg "$DM_CG" "${U[6]}" "Bonne dégustation !"

DM_DP=$(create_dm "${T[3]}" "${U[15]}"); echo "  DM Damien↔Pierre       $DM_DP"
sql_msg "$DM_DP" "${U[3]}" "Pierre tu joues ce soir ?"
sql_msg "$DM_DP" "${U[15]}" "Ouais dispo vers 21h !"
sql_msg "$DM_DP" "${U[3]}" "Top, je lance la partie à 21h"
sql_msg "$DM_DP" "${U[15]}" "GG d'avance 😏"

DM_EV=$(create_dm "${T[4]}" "${U[19]}"); echo "  DM Emma↔Valentine      $DM_EV"
sql_msg "$DM_EV" "${U[4]}" "Valentine ! Tu vends tes œuvres ?"
sql_msg "$DM_EV" "${U[19]}" "C'est magnifique ! Tu vends tes œuvres ?"
sql_msg "$DM_EV" "${U[4]}" "Pas encore mais j'y pense sérieusement"
sql_msg "$DM_EV" "${U[19]}" "Tu devrais ! J'en achèterai une 🎨"

DM_FT=$(create_dm "${T[5]}" "${U[18]}"); echo "  DM Florian↔Thomas      $DM_FT"
sql_msg "$DM_FT" "${U[5]}" "Thomas match demain ?"
sql_msg "$DM_FT" "${U[18]}" "Woah c'est sick 🔥🔥"
sql_msg "$DM_FT" "${U[5]}" "On gagne à coup sûr !"
sql_msg "$DM_FT" "${U[18]}" "Let's go 💪"

DM_HR=$(create_dm "${T[7]}" "${U[16]}"); echo "  DM Hugo↔Romain         $DM_HR"
sql_msg "$DM_HR" "${U[7]}" "Romain t'as fini le rapport ?"
sql_msg "$DM_HR" "${U[16]}" "Presque, il me reste l'intro"
sql_msg "$DM_HR" "${U[7]}" "Ok, on se sync ce soir 20h ?"
sql_msg "$DM_HR" "${U[16]}" "Parfait 👍"

DM_IM=$(create_dm "${T[8]}" "${U[12]}"); echo "  DM Ines↔Marie          $DM_IM"
sql_msg "$DM_IM" "${U[8]}" "Marie tu as les notes du cours ?"
sql_msg "$DM_IM" "${U[12]}" "Oui je t'envoie ça tout de suite"
sql_msg "$DM_IM" "${U[8]}" "Tu es une sainte 🙏"
sql_msg "$DM_IM" "${U[12]}" "Haha de rien 😄"

DM_JS=$(create_dm "${T[9]}" "${U[17]}"); echo "  DM Julien↔Sarah        $DM_JS"
sql_msg "$DM_JS" "${U[9]}" "Sarah ! Ciné ce soir ?"
sql_msg "$DM_JS" "${U[17]}" "22h c'est parfait ! On se retrouve devant..."
sql_msg "$DM_JS" "${U[9]}" "Super, j'achète les billets"
sql_msg "$DM_JS" "${U[17]}" "Trop sympa merci !"

DM_NO=$(create_dm "${T[13]}" "${U[14]}"); echo "  DM Nathan↔Oceane       $DM_NO"
sql_msg "$DM_NO" "${U[13]}" "Oceane tu regardes quoi ce soir ?"
sql_msg "$DM_NO" "${U[14]}" "Un docu sur les océans ahah"
sql_msg "$DM_NO" "${U[13]}" "Trop logique 🌊 Bonne soirée !"
sql_msg "$DM_NO" "${U[14]}" "Toi aussi 😊"

DM_KL=$(create_dm "${T[10]}" "${U[11]}"); echo "  DM Kenza↔Luca          $DM_KL"
sql_msg "$DM_KL" "${U[10]}" "Luca t'as pensé à la déco pour la soirée ?"
sql_msg "$DM_KL" "${U[11]}" "Ouais j'ai une idée. On fait bohème ?"
sql_msg "$DM_KL" "${U[10]}" "J'adore ! Je m'occupe des lumières"
sql_msg "$DM_KL" "${U[11]}" "Parfait team ✨"

DM_BC=$(create_dm "${T[1]}" "${U[2]}"); echo "  DM Baptiste↔Camille    $DM_BC"
sql_msg "$DM_BC" "${U[1]}" "Cam t'as vu la nouvelle expo au Louvre ?"
sql_msg "$DM_BC" "${U[2]}" "Non encore ! T'y vas ?"
sql_msg "$DM_BC" "${U[1]}" "Ce dimanche, tu viens ?"
sql_msg "$DM_BC" "${U[2]}" "Avec plaisir ! 🎨"

# ── Groupes ──────────────────────────────────────────────────────────────────

# Groupe 1 : La Squad (Alice, Baptiste, Camille, Damien, Emma)
GRP_SQUAD=$(create_group "${T[0]}" "La Squad 🔥" "${U[1]}" "${U[2]}" "${U[3]}" "${U[4]}")
echo "  Group La Squad         $GRP_SQUAD"
sql_msg "$GRP_SQUAD" "${U[0]}" "Salut la squad ! Soirée vendredi ?"
sql_msg "$GRP_SQUAD" "${U[1]}" "Trop partant ! Vendredi ça marche ?"
sql_msg "$GRP_SQUAD" "${U[2]}" "Parfait pour moi 🎉"
sql_msg "$GRP_SQUAD" "${U[3]}" "J'apporte les chips"
sql_msg "$GRP_SQUAD" "${U[4]}" "Et moi les boissons 🥤"
sql_msg "$GRP_SQUAD" "${U[0]}" "Chez moi alors ! Dès 19h"
sql_msg "$GRP_SQUAD" "${U[1]}" "On arrive à 20h 👍"
sql_msg "$GRP_SQUAD" "${U[2]}" "Hâte d'y être !"

# Groupe 2 : Les Sportifs (Florian, Hugo, Romain, Thomas, Pierre)
GRP_SPORT=$(create_group "${T[5]}" "Les Sportifs 🏃" "${U[7]}" "${U[15]}" "${U[16]}" "${U[18]}")
echo "  Group Les Sportifs     $GRP_SPORT"
sql_msg "$GRP_SPORT" "${U[5]}" "Les gars, reprise lundi 18h ?"
sql_msg "$GRP_SPORT" "${U[7]}" "Trop motivé ! Quel terrain ?"
sql_msg "$GRP_SPORT" "${U[15]}" "Stade municipal ?"
sql_msg "$GRP_SPORT" "${U[16]}" "Je serai là 💪"
sql_msg "$GRP_SPORT" "${U[18]}" "On va tout déchirer cette saison !"
sql_msg "$GRP_SPORT" "${U[5]}" "Bonne mentalité 🏆"

# Groupe 3 : Girls ✨ (Giulia, Ines, Kenza, Marie, Oceane, Valentine)
GRP_GIRLS=$(create_group "${T[6]}" "Girls ✨" "${U[8]}" "${U[10]}" "${U[12]}" "${U[14]}" "${U[19]}")
echo "  Group Girls            $GRP_GIRLS"
sql_msg "$GRP_GIRLS" "${U[6]}" "Les filles ! Brunch dimanche ?"
sql_msg "$GRP_GIRLS" "${U[8]}" "Trop bien ! Où ça ?"
sql_msg "$GRP_GIRLS" "${U[10]}" "Le Café des Arts, c'est trop bon 😍"
sql_msg "$GRP_GIRLS" "${U[12]}" "J'y suis allée c'est validé !"
sql_msg "$GRP_GIRLS" "${U[14]}" "Résa pour 6 ! Je m'en occupe 🙌"
sql_msg "$GRP_GIRLS" "${U[19]}" "Vous êtes les meilleures ✨"
sql_msg "$GRP_GIRLS" "${U[6]}" "À dimanche les girls ! 💕"

# Groupe 4 : Projet final 📚 (tous les 20)
GRP_PROJET=$(create_group "${T[0]}" "Projet final 📚" \
  "${U[1]}" "${U[2]}" "${U[3]}" "${U[4]}" "${U[5]}" "${U[6]}" "${U[7]}" "${U[8]}" "${U[9]}" \
  "${U[10]}" "${U[11]}" "${U[12]}" "${U[13]}" "${U[14]}" "${U[15]}" "${U[16]}" "${U[17]}" "${U[18]}" "${U[19]}")
echo "  Group Projet final     $GRP_PROJET"
sql_msg "$GRP_PROJET" "${U[0]}" "Bienvenue dans le groupe projet ! 📚"
sql_msg "$GRP_PROJET" "${U[1]}" "Salut tout le monde ! On commence quand ?"
sql_msg "$GRP_PROJET" "${U[2]}" "Je propose de se répartir les tâches ce soir"
sql_msg "$GRP_PROJET" "${U[5]}" "Bonne idée, j'ai créé un doc partagé"
sql_msg "$GRP_PROJET" "${U[9]}" "Quelqu'un pour le backend ?"
sql_msg "$GRP_PROJET" "${U[7]}" "Je prends le backend avec Romain"
sql_msg "$GRP_PROJET" "${U[16]}" "OK je suis dispo"
sql_msg "$GRP_PROJET" "${U[3]}" "Moi je fais le front avec Emma"
sql_msg "$GRP_PROJET" "${U[4]}" "Super !"
sql_msg "$GRP_PROJET" "${U[12]}" "Je m'occupe de la documentation"
sql_msg "$GRP_PROJET" "${U[0]}" "Parfait. Réunion de suivi jeudi 17h ?"
sql_msg "$GRP_PROJET" "${U[18]}" "Noté 📅"
sql_msg "$GRP_PROJET" "${U[13]}" "Je prépare les slides"
sql_msg "$GRP_PROJET" "${U[17]}" "On va assurer 💪"

# Groupe 5 : Lyonnais 🦁 (Damien, Emma, Florian)
GRP_LYON=$(create_group "${T[3]}" "Lyonnais 🦁" "${U[4]}" "${U[5]}")
echo "  Group Lyonnais         $GRP_LYON"
sql_msg "$GRP_LYON" "${U[3]}" "Bons plans restau à Lyon ce soir ?"
sql_msg "$GRP_LYON" "${U[4]}" "Chez Paul Bocuse ?! Haha un peu cher"
sql_msg "$GRP_LYON" "${U[5]}" "Le Bouchon Lyonnais rue Mercière c'est top"
sql_msg "$GRP_LYON" "${U[3]}" "Parfait ! 20h ça vous va ?"
sql_msg "$GRP_LYON" "${U[4]}" "Yes !"
sql_msg "$GRP_LYON" "${U[5]}" "On y va 🍷"

# ─────────────────────────────────────────────────────────────────────────────
# 6. Stories géolocalisées (pour tester la page Discover)
# ─────────────────────────────────────────────────────────────────────────────

echo ""
echo "==> 6/6  Stories géolocalisées..."

# Paris — 4 stories proches (radius ~5km)
create_story "${T[0]}" "Alice"    48.8566  2.3522 "Belle journée à la Tour Eiffel 🗼"  10
create_story "${T[1]}" "Baptiste" 48.8738  2.2950 "Balade au Bois de Boulogne 🌳"      11
create_story "${T[2]}" "Camille"  48.8606  2.3376 "Visite du Louvre aujourd'hui 🎨"    12
create_story "${T[0]}" "Alice"    48.8490  2.3650 "Street food au Marché d'Aligre ❤️"  13
echo "  Stories Paris: Alice, Baptiste, Camille"

# Lyon — 3 stories proches
create_story "${T[3]}" "Damien"  45.7640  4.8357 "Vieux Lyon en mode touriste 🏛️"   20
create_story "${T[4]}" "Emma"    45.7483  4.8453 "Coucher de soleil sur la Saône 🌅" 21
create_story "${T[5]}" "Florian" 45.7820  4.8217 "Run matinal sur les quais 🏃"      22
echo "  Stories Lyon: Damien, Emma, Florian"

# Marseille — 2 stories
create_story "${T[6]}" "Giulia" 43.2965  5.3698 "Calanques de Marseille 🌊"       30
create_story "${T[7]}" "Hugo"   43.3050  5.3610 "Le Vieux Port au lever du jour ⚓" 31
echo "  Stories Marseille: Giulia, Hugo"

# Bordeaux — 2 stories
create_story "${T[8]}" "Ines"   44.8378 -0.5792 "Cité du Vin, une merveille 🍷" 40
create_story "${T[9]}" "Julien" 44.8200 -0.5900 "Miroir d'eau Place de la Bourse 💧" 41
echo "  Stories Bordeaux: Ines, Julien"

# Nice — 2 stories
create_story "${T[10]}" "Kenza" 43.7102  7.2620 "Promenade des Anglais 😎" 50
create_story "${T[11]}" "Luca"  43.7260  7.2748 "Monaco juste à côté 🎰"    51
echo "  Stories Nice: Kenza, Luca"

# Autres villes — 1 story chacun
create_story "${T[12]}" "Marie"     43.6047  1.4442 "Toulouse la ville rose 🌸"       60
create_story "${T[13]}" "Nathan"    47.2184 -1.5536 "Nantes et son château 🏰"        61
create_story "${T[14]}" "Oceane"    48.5734  7.7521 "Cathédrale de Strasbourg 🕍"     62
create_story "${T[15]}" "Pierre"    50.6292  3.0573 "Braderie de Lille 🛍️"            63
create_story "${T[16]}" "Romain"    48.1173 -1.6778 "Bretagne et ses crêpes 🥞"       64
create_story "${T[17]}" "Sarah"     43.6108  3.8767 "Montpellier by night 🌙"         65
create_story "${T[18]}" "Thomas"    45.1885  5.7245 "Grenoble sous la neige ❄️"       66
create_story "${T[19]}" "Valentine" 49.4432  1.0993 "Rouen et Jeanne d'Arc 🏹"        67
echo "  Stories autres villes"

echo ""
echo "==> Seed terminé ✅"
echo ""
echo "    👥 20 utilisateurs  (mot de passe: $PASSWORD)"
echo "    📍 Localisations    Paris × 3 | Lyon × 3 | Marseille × 2 | Bordeaux × 2 | Nice × 2 | autres"
echo "    🤝 ~41 contacts bidirectionnels"
echo "    💬 12 conversations DM + 5 groupes"
echo "    📨 ~100 messages"
echo "    📸 20 stories géolocalisées (découvrez par ville !)"
echo ""
echo "    Pour tester Discover : positionnez-vous près de Paris, Lyon ou Marseille"
echo "    (ou sélectionnez la ville manuellement dans le filtre)"

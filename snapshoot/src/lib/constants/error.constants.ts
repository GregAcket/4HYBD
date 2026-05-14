import type { Message } from "@/lib/types/text"

export const EMAIL_ERROR_MESSAGE : Message = {
    title:"Email invalide",
    description:"Veuillez entrer une adresse email valide"
}

export const INSECURE_PASSWORD_ERROR_MESSAGE: Message={
    title:"Mot de passe invalide",
    description:""
}

export const MISMATCH_PASSWORD_ERROR_MESSAGE: Message={
    title:"Les deux mots de passe ne correspondent pas",
    description:""
}

export const REGISTER_400_EXISTING_ERROR: Message={
    title:"Un compte utilise déjà cette email",
    description:""
}

export const AUTH_400_BAD_REQUEST_ERROR: Message={
    title:"Les informations sont incorrectes",
    description:""
}

export const SESSION_NOT_FIND_ERROR: Message={
    title:"Problème de connexion",
    description:"L'id de la session n'a pas été trouvée"
}

export const DEFAULT_ERROR: Message={
    title:"Une erreur s'est produite",
    description:"Veuillez réessayer ou revenir plus tard"
}

export const USER_NOT_FOUND : Message={
    title:"Veuillez vous reconnecter",
    description:"Vôtre session semble avoir expirée"
}

export const USER_BAD_REQUEST_ERROR: Message = {
    title:"Certaines informations sont invalides",
    description:""
}

export const USER_DELETE_ERROR: Message = {
    title:"Votre compte n'a pas été supprimé",
    description:"Une erreur est survenue. Veuillez rééssayer, ou contacter notre support si l'erreur persiste."
}

export const PSEUDO_TOO_SHORT_ERROR : Message = {
    title:"Votre pseudo n'est pas valide",
    description:""
}

export const HOTELS_FETCH_ERROR: Message ={
    title:"Une erreur s'est produite",
    description:"Une erreur s'est produite lors de la récupération des hôtels. Veuillez réessayer."
}

export const HOTEL_FETCH_BY_ID_ERROR: Message ={
    title:"L'hotel que vous rechercher n'a pas été trouvé",
    description:""
}

export const HOTELS_CREATE_ERROR: Message ={
    title:"Une erreur s'est produite",
    description:"L'ajout d'un hôtel de s'est pas fait. Veuillez réessayer."
}

export const HOTELS_UPDATE_ERROR: Message ={
    title:"Une erreur s'est produite",
    description:"La mise à jour n'a pas eu lieu. Veuillez réessayer."
}

export const BOOKING_ERROR: Message = {
    title:"Une erreur s'est produite",
    description:"Veuillez réessayer."
}
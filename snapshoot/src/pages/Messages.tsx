import { addOutline, peopleOutline } from "ionicons/icons";
import { useHistory } from "react-router-dom";
import { useCallback, useMemo, useState } from "react";
import {
  IonContent,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonToolbar,
  IonButton,
  IonIcon,
} from "@ionic/react";
import useConversations, {
  type EnrichedConversation,
} from "@/hooks/messaging/useConversations";
import useConversationDeepLink from "@/hooks/messaging/useConversationDeepLink";
import ConversationsList from "@/components/messaging/ConversationsList";
import ConversationView from "@/components/messaging/ConversationView";
import NewGroupModal from "@/components/messaging/NewGroupModal";
import { MESSAGES_PATH } from "@/lib/constants/routes.constants";
import GeneralLayout from "../components/general-layout/GeneralLayout";
import "./Messages.css";

type Tab = "all" | "groups";

const Messages: React.FC = () => {
  const history = useHistory();

  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<EnrichedConversation | null>(null);
  const [isNewGroupOpen, setIsNewGroupOpen] = useState(false);

  const { data: conversations = [], isLoading, isError } = useConversations();

  const handleOpen = useCallback((conv: EnrichedConversation) => {
    setSelected(conv);
  }, []);

  useConversationDeepLink({
    conversations,
    isLoading,
    onOpen: handleOpen,
    basePath: MESSAGES_PATH,
  });

  const filtered = useMemo(() => {
    const query = search.toLowerCase();
    return conversations.filter((c) => {
      const matchesTab = tab === "all" || (tab === "groups" && c.isGroup);
      const matchesSearch = c.displayName.toLowerCase().includes(query);
      return matchesTab && matchesSearch;
    });
  }, [conversations, tab, search]);

  if (selected) {
    return (
      <ConversationView
        conversation={selected}
        onBack={() => setSelected(null)}
      />
    );
  }

  return (
    <GeneralLayout
      title="Messages"
      actions={
        <>
          <IonButton
            fill="clear"
            size="default"
            onClick={() => setIsNewGroupOpen(true)}
            className="home-action-button"
          >
            <IonIcon
              icon={peopleOutline}
              slot="icon-only"
            />
          </IonButton>
          <IonButton
            fill="clear"
            size="default"
            onClick={() => history.push("/friends")}
            className="home-action-button"
          >
            <IonIcon
              icon={addOutline}
              slot="icon-only"
            />
          </IonButton>
        </>
      }
    >
      <IonToolbar>
        <IonSearchbar
          value={search}
          onIonInput={(e) => setSearch(e.detail.value ?? "")}
          placeholder="Search conversations..."
          debounce={200}
        />
      </IonToolbar>
      <IonToolbar>
        <IonSegment
          value={tab}
          onIonChange={(e) => setTab(e.detail.value as Tab)}
        >
          <IonSegmentButton value="all">
            <IonLabel>All</IonLabel>
          </IonSegmentButton>
          <IonSegmentButton value="groups">
            <IonLabel>Groups</IonLabel>
          </IonSegmentButton>
        </IonSegment>
      </IonToolbar>
      <IonContent>
        <ConversationsList
          conversations={filtered}
          isLoading={isLoading}
          isError={isError}
          onSelect={handleOpen}
        />
      </IonContent>
      <NewGroupModal
        isOpen={isNewGroupOpen}
        onClose={() => setIsNewGroupOpen(false)}
      />
    </GeneralLayout>
  );
};

export default Messages;

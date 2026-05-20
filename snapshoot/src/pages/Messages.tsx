import { addOutline, peopleOutline } from "ionicons/icons";
import { useHistory } from "react-router-dom";
import { useCallback, useState } from "react";
import {
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonButton,
  IonIcon,
} from "@ionic/react";
import useConversations, {
  type EnrichedConversation,
} from "@/hooks/messaging/useConversations";
import ConversationsList from "@/components/messaging/ConversationsList";
import NewGroupModal from "@/components/messaging/NewGroupModal";
import { conversationLink } from "@/lib/constants/routes.constants";
import GeneralLayout from "../components/general-layout/GeneralLayout";
import "./Messages.css";

type Tab = "friends" | "groups";

const Messages: React.FC = () => {
  const history = useHistory();

  const [tab, setTab] = useState<Tab>("friends");
  const [search, setSearch] = useState("");
  const [isNewGroupOpen, setIsNewGroupOpen] = useState(false);

  const { data: conversations = [], isLoading, isError } = useConversations();

  const handleOpen = useCallback(
    (conv: EnrichedConversation) => {
      history.push(conversationLink(conv.id));
    },
    [history],
  );

  const filtered = conversations.filter((c) => {
    const matchesTab = (tab === "friends" && !c.isGroup) || (tab === "groups" && c.isGroup);
    const matchesSearch = c.displayName
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <GeneralLayout
      title="Messages"
      actions={
        <>
          <IonButton
            fill="clear"
            size="default"
            onClick={() => setIsNewGroupOpen(true)}
            className="messages__action-btn"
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
            className="messages__action-btn"
          >
            <IonIcon
              icon={addOutline}
              slot="icon-only"
            />
          </IonButton>
        </>
      }
    >
      <div className="messages">
        <IonSearchbar
          className="messages__searchbar"
          mode="ios"
          value={search}
          onIonInput={(e) => setSearch(e.detail.value ?? "")}
          placeholder="Search conversations..."
          debounce={200}
        />

        <IonSegment
          className="messages__tabs"
          mode="ios"
          value={tab}
          onIonChange={(e) => setTab(e.detail.value as Tab)}
        >
          <IonSegmentButton value="friends">
            <IonLabel>Friends</IonLabel>
          </IonSegmentButton>
          <IonSegmentButton value="groups">
            <IonLabel>Groups</IonLabel>
          </IonSegmentButton>
        </IonSegment>

        <ConversationsList
          conversations={filtered}
          isLoading={isLoading}
          isError={isError}
          onSelect={handleOpen}
        />
      </div>

      <NewGroupModal
        isOpen={isNewGroupOpen}
        onClose={() => setIsNewGroupOpen(false)}
      />
    </GeneralLayout>
  );
};

export default Messages;

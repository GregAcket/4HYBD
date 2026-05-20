import { addOutline, peopleOutline } from "ionicons/icons";
import { useHistory } from "react-router-dom";
import { useState } from "react";
import {
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonSpinner,
  IonButton,
  IonIcon,
} from "@ionic/react";
import useConversations, {
  type EnrichedConversation,
} from "@/hooks/messaging/useConversations";
import ConversationItem from "@/components/messaging/ConversationItem";
import ConversationView from "@/components/messaging/ConversationView";
import NewGroupModal from "@/components/messaging/NewGroupModal";
import GeneralLayout from "../components/general-layout/GeneralLayout";
import "./Messages.css";

type Tab = "friends" | "groups";

const Messages: React.FC = () => {
  const history = useHistory();

  const [tab, setTab] = useState<Tab>("friends");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<EnrichedConversation | null>(null);
  const [isNewGroupOpen, setIsNewGroupOpen] = useState(false);

  const { data: conversations = [], isLoading, isError } = useConversations();

  const filtered = conversations.filter((c) => {
    const matchesTab = (tab === "friends" && !c.isGroup) || (tab === "groups" && c.isGroup);
    const matchesSearch = c.displayName
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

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

        {isLoading && (
          <div className="messages__loading">
            <IonSpinner name="crescent" />
          </div>
        )}

        {isError && (
          <p className="messages__empty">Failed to load conversations</p>
        )}

        {!isLoading && !isError && filtered.length === 0 && (
          <p className="messages__empty">No conversations yet</p>
        )}

        <div className="messages__list">
          {filtered.map((conv) => (
            <ConversationItem
              key={conv.id}
              conversation={conv}
              onClick={() => setSelected(conv)}
            />
          ))}
        </div>
      </div>

      <NewGroupModal
        isOpen={isNewGroupOpen}
        onClose={() => setIsNewGroupOpen(false)}
      />
    </GeneralLayout>
  );
};

export default Messages;

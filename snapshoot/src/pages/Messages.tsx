import { IonButton, IonIcon } from "@ionic/react";
import { addOutline } from "ionicons/icons";
import { useHistory } from "react-router-dom";

import { useState } from "react";
import {
  IonContent,
  IonHeader,
  IonPage,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonSpinner,
  IonText,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonIcon,
} from "@ionic/react";
import { addOutline } from "ionicons/icons";
import useConversations, {
  type EnrichedConversation,
} from "@/hooks/messaging/useConversations";
import ConversationItem from "@/components/messaging/ConversationItem";
import ConversationView from "@/components/messaging/ConversationView";
import "./Messages.css";
import ExploreContainer from "../components/ExploreContainer";
import GeneralLayout from "../components/general-layout/GeneralLayout";

type Tab = "all" | "groups";

const Messages: React.FC = () => {
  const history = useHistory();

  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<EnrichedConversation | null>(null);

  const { data: conversations = [], isLoading, isError } = useConversations();

  const filtered = conversations.filter((c) => {
    const matchesTab = tab === "all" || (tab === "groups" && c.isGroup);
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
        {isLoading && (
          <div className="messages__loading">
            <IonSpinner name="crescent" />
          </div>
        )}

        {isError && (
          <div className="messages__empty">
            <IonText color="medium">Failed to load conversations</IonText>
          </div>
        )}

        {!isLoading && !isError && filtered.length === 0 && (
          <div className="messages__empty">
            <IonText color="medium">No conversations yet</IonText>
          </div>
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
      </IonContent>
    </GeneralLayout>
  );
};

export default Messages;

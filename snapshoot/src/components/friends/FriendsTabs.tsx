import { IonIcon, IonLabel, IonSegment, IonSegmentButton } from "@ionic/react";
import { peopleOutline, personAddOutline } from "ionicons/icons";

export type FriendsTab = "my" | "add";

interface FriendsTabsProps {
  tab: FriendsTab;
  onChange: (tab: FriendsTab) => void;
  friendsCount: number;
}

const FriendsTabs: React.FC<FriendsTabsProps> = ({
  tab,
  onChange,
  friendsCount,
}) => (
  <IonSegment
    value={tab}
    onIonChange={(e) => onChange(e.detail.value as FriendsTab)}
    className="friends__tabs"
    mode="ios"
  >
    <IonSegmentButton
      value="my"
      layout="icon-start"
    >
      <IonIcon icon={peopleOutline} />
      <IonLabel>My Friends ({friendsCount})</IonLabel>
    </IonSegmentButton>
    <IonSegmentButton
      value="add"
      layout="icon-start"
    >
      <IonIcon icon={personAddOutline} />
      <IonLabel>Add Friends</IonLabel>
    </IonSegmentButton>
  </IonSegment>
);

export default FriendsTabs;

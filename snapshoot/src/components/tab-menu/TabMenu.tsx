import { IonIcon, IonLabel, IonTabBar, IonTabButton } from '@ionic/react';
import { cameraOutline, chatbubbleOutline, compassOutline, homeOutline, personOutline } from 'ionicons/icons';
import useStoryCreationStore from '@/store/useStoryCreationStore';
import useConversations from '@/hooks/messaging/useConversations';
import usePendingFriendRequests from '@/hooks/friends/usePendingFriendRequests';
import StoryCreationModal from '@/components/stories/StoryCreationModal';
import './TabMenu.css';

const TabMenu = () => {
    const openCreation = useStoryCreationStore((s) => s.open);
    const { data: conversations = [] } = useConversations();
    const totalUnread = conversations.reduce((sum, c) => sum + (c.unreadCount ?? 0), 0);
    const pendingRequests = usePendingFriendRequests();

    const handleCameraClick = (e: CustomEvent) => {
        e.preventDefault();
        openCreation();
    };

    return (
        <>
            <IonTabBar slot="bottom" className="tab-menu">
                <IonTabButton tab="home" href="/tabs/home" className="tab-menu-button">
                    <IonIcon aria-hidden="true" icon={homeOutline} />
                    <IonLabel>Home</IonLabel>
                </IonTabButton>

                <IonTabButton tab="messages" href="/tabs/messages" className="tab-menu-button">
                    <span className="tab-icon-wrapper">
                        <IonIcon aria-hidden="true" icon={chatbubbleOutline} />
                        {totalUnread > 0 && (
                            <span className="tab-badge">
                                {totalUnread > 99 ? '99+' : totalUnread}
                            </span>
                        )}
                    </span>
                    <IonLabel>Messages</IonLabel>
                </IonTabButton>

                <IonTabButton
                    tab="camera"
                    className="tab-menu-button tab-menu-button--primary"
                    onClick={handleCameraClick}
                >
                    <span className="tab-menu-fab">
                        <IonIcon aria-hidden="true" icon={cameraOutline} />
                    </span>
                </IonTabButton>

                <IonTabButton tab="discover" href="/tabs/discover" className="tab-menu-button">
                    <IonIcon aria-hidden="true" icon={compassOutline} />
                    <IonLabel>Discover</IonLabel>
                </IonTabButton>

                <IonTabButton tab="profile" href="/tabs/profile" className="tab-menu-button">
                    <span className="tab-icon-wrapper">
                        <IonIcon aria-hidden="true" icon={personOutline} />
                        {pendingRequests > 0 && (
                            <span className="tab-badge">
                                {pendingRequests > 99 ? '99+' : pendingRequests}
                            </span>
                        )}
                    </span>
                    <IonLabel>Profile</IonLabel>
                </IonTabButton>
            </IonTabBar>

            <StoryCreationModal />
        </>
    );
};

export default TabMenu;
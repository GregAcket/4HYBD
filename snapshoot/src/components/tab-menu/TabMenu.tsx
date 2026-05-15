import { IonIcon, IonLabel, IonTabBar, IonTabButton } from '@ionic/react';
import { cameraOutline, chatbubbleOutline, compassOutline, homeOutline, personOutline } from 'ionicons/icons';
import useStoryCreationStore from '@/store/useStoryCreationStore';
import StoryCreationModal from '@/components/stories/StoryCreationModal';
import './TabMenu.css';

const TabMenu = () => {
    const openCreation = useStoryCreationStore((s) => s.open);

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
                    <IonIcon aria-hidden="true" icon={chatbubbleOutline} />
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
                    <IonIcon aria-hidden="true" icon={personOutline} />
                    <IonLabel>Profile</IonLabel>
                </IonTabButton>
            </IonTabBar>

            <StoryCreationModal />
        </>
    );
};

export default TabMenu;
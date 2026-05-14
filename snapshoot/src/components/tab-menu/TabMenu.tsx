import { IonIcon, IonLabel, IonTabBar, IonTabButton } from '@ionic/react';
import { cameraOutline, chatbubbleOutline, compassOutline, homeOutline, personOutline } from 'ionicons/icons';
import './TabMenu.css';

const TabMenu = () => {
    return (
        <IonTabBar slot="bottom" className="tab-menu">
            <IonTabButton tab="home" href="/home" className="tab-menu-button">
                <IonIcon aria-hidden="true" icon={homeOutline} />
                <IonLabel>Home</IonLabel>
            </IonTabButton>

            <IonTabButton tab="messages" href="/messages" className="tab-menu-button">
                <IonIcon aria-hidden="true" icon={chatbubbleOutline} />
                <IonLabel>Messages</IonLabel>
            </IonTabButton>

            <IonTabButton tab="camera" href="/camera" className="tab-menu-button tab-menu-button--primary">
                <span className="tab-menu-fab">
                    <IonIcon aria-hidden="true" icon={cameraOutline} />
                </span>
            </IonTabButton>

            <IonTabButton tab="discover" href="/discover" className="tab-menu-button">
                <IonIcon aria-hidden="true" icon={compassOutline} />
                <IonLabel>Discover</IonLabel>
            </IonTabButton>

            <IonTabButton tab="profile" href="/profile" className="tab-menu-button">
                <IonIcon aria-hidden="true" icon={personOutline} />
                <IonLabel>Profile</IonLabel>
            </IonTabButton>
        </IonTabBar>
    );
};

export default TabMenu;
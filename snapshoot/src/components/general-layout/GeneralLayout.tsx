import { IonButton, IonContent, IonHeader, IonIcon, IonPage, IonText, IonTitle, IonToolbar } from '@ionic/react';
import { arrowBackOutline } from 'ionicons/icons';
import './GeneralLayout.css';

type GeneralLayoutProps = {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
    actions?: React.ReactNode;
    onBack?: () => void;
};

const GeneralLayout = ({ children, title, subtitle, actions, onBack }: GeneralLayoutProps) => {
    return (
        <IonPage className="page">
            <IonHeader className="page-header" mode="ios">
                <IonToolbar className="page-toolbar">
                    <div className="page-header-row">
                        {onBack && (
                            <IonButton
                                fill="clear"
                                className="page-header-back"
                                onClick={onBack}
                            >
                                <IonIcon icon={arrowBackOutline} slot="icon-only" />
                            </IonButton>
                        )}
                        <div className="page-header-text">
                            <IonTitle className="page-title">{title}</IonTitle>
                            {subtitle && (
                                <IonText className="page-subtitle">
                                    <p>{subtitle}</p>
                                </IonText>
                            )}
                        </div>
                        {actions && <div className="page-header-actions">{actions}</div>}
                    </div>
                </IonToolbar>
            </IonHeader>

            <IonContent className="page-content" fullscreen>
                {children}
            </IonContent>
        </IonPage>
    );
};

export default GeneralLayout;
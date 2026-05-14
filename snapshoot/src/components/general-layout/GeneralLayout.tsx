import { IonContent, IonHeader, IonPage, IonText, IonTitle, IonToolbar } from '@ionic/react';
import './GeneralLayout.css';

type GeneralLayoutProps = {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
    actions?: React.ReactNode;
};

const GeneralLayout = ({ children, title, subtitle, actions }: GeneralLayoutProps) => {
    return (
        <IonPage className="page">
            <IonHeader className="page-header" mode="ios">
                <IonToolbar className="page-toolbar">
                    <div className="page-header-row">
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
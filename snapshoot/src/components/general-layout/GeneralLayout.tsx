import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';


const GeneralLayout = ({ children, title, actions }: { children: React.ReactNode, title: string, actions?: React.ReactNode }) => {

    return(
        <IonPage>
            <GeneralLayout.Header title={title} actions={actions} />
            <IonContent fullscreen>
                <GeneralLayoutHeader title={title} isCondense />

                {/* main content */}
                {children}

            </IonContent>
        </IonPage>
    )
}

const GeneralLayoutHeader = ({ title, isCondense=false, actions }: { title: string, isCondense?: boolean, actions?: React.ReactNode }) => {
    return(
        <IonHeader collapse={isCondense ? "condense" : undefined}>
            <IonToolbar>
                <IonTitle>{title}</IonTitle>
                {actions && !isCondense && actions}
            </IonToolbar>
        </IonHeader>
    )
}
GeneralLayout.Header = GeneralLayoutHeader;

export default GeneralLayout;



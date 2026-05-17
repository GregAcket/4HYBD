import { IonButton, IonIcon } from '@ionic/react';
import { addOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import ExploreContainer from '../components/ExploreContainer';
import GeneralLayout from '../components/general-layout/GeneralLayout';

const Messages: React.FC = () => {
  const history = useHistory();

  return (
    <GeneralLayout
      title="Messages"
      actions={
        <IonButton
          fill="clear"
          size="default"
          onClick={() => history.push('/friends')}
          className='home-action-button'
        >
          <IonIcon icon={addOutline} slot="icon-only" />
        </IonButton>
      }
    >
        <ExploreContainer name="Content" />
    </GeneralLayout>
  );
};

export default Messages;

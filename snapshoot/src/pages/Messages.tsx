import ExploreContainer from '../components/ExploreContainer';
import GeneralLayout from '../components/general-layout/GeneralLayout';

const Messages: React.FC = () => {
  return (
    <GeneralLayout 
      title="Messages"
    >
        <ExploreContainer name="Content" />
    </GeneralLayout>
  );
};

export default Messages;

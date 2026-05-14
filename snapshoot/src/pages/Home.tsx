import ExploreContainer from '../components/ExploreContainer';
import './Home.css';
import GeneralLayout from '../components/general-layout/GeneralLayout';

const Tab1: React.FC = () => {
  return (
    <GeneralLayout 
      title="Snapshoot"
      subtitle='Stories of your friends'
    >
        <ExploreContainer name="Content" />
    </GeneralLayout>
  );
};

export default Tab1;

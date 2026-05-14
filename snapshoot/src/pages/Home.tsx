import ExploreContainer from '../components/ExploreContainer';
import './Home.css';
import GeneralLayout from '../components/general-layout/GeneralLayout';

const Tab1: React.FC = () => {
  return (
    <GeneralLayout 
      title="Tab 1"
    >
        <ExploreContainer name="Tab 1 page" />
    </GeneralLayout>
  );
};

export default Tab1;

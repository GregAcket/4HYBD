import ExploreContainer from '../components/ExploreContainer';
import GeneralLayout from '../components/general-layout/GeneralLayout';

const Discover: React.FC = () => {
  return (
    <GeneralLayout 
      title="Discover"
    >
        <ExploreContainer name="Content" />
    </GeneralLayout>
  );
};

export default Discover;

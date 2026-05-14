import ExploreContainer from '../components/ExploreContainer';
import GeneralLayout from '../components/general-layout/GeneralLayout';

const Profile: React.FC = () => {
  return (
    <GeneralLayout 
      title="Profile"
    >
        <ExploreContainer name="Content" />
    </GeneralLayout>
  );
};

export default Profile;

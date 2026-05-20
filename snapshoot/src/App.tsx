import { Redirect, Route } from 'react-router-dom';
import {
  IonApp,
  IonRouterOutlet,
  IonTabs,
  setupIonicReact,
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';

import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import Home from './pages/Home';
import Messages from './pages/Messages';
import ConversationPage from './pages/ConversationPage';
import Discover from './pages/Discover';
import Profile from './pages/Profile';
import Friends from './pages/Friends';
import TabMenu from './components/tab-menu/TabMenu';
import ProtectedRoute from './components/ProtectedRoute';
import PermissionsSetup from './components/PermissionsSetup';
import NotificationSetup from './components/NotificationSetup';
import useAuthStore from '@/store/useAuthStore';
import useContactEvents from '@/hooks/messaging/useContactEvents';
import useConversationEvents from '@/hooks/messaging/useConversationEvents';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';
import '@ionic/react/css/palettes/dark.always.css';
import './theme/variables.css';

setupIonicReact();

const App: React.FC = () => {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  useContactEvents();
  useConversationEvents();

  return (
    <IonApp>
      <IonReactRouter>
        <IonRouterOutlet>
          {/* Auth routes */}
          <Route exact path="/register" component={RegisterPage} />
          <Route exact path="/login" component={LoginPage} />

          {/* Protected sub-pages */}
          <Route exact path="/friends">
            <ProtectedRoute>
              <Friends />
            </ProtectedRoute>
          </Route>

          {/* Protected tabs */}
          <Route path="/tabs">
            <ProtectedRoute>
              <PermissionsSetup />
              <NotificationSetup />
              <IonTabs>
                <IonRouterOutlet>
                  <Route exact path="/tabs/home" component={Home} />
                  <Route exact path="/tabs/messages" component={Messages} />
                  <Route
                    exact
                    path="/tabs/messages/:conversationId"
                    component={ConversationPage}
                  />
                  <Route exact path="/tabs/discover" component={Discover} />
                  <Route exact path="/tabs/profile" component={Profile} />
                  <Route exact path="/tabs">
                    <Redirect to="/tabs/messages" />
                  </Route>
                </IonRouterOutlet>

                <TabMenu />
              </IonTabs>
            </ProtectedRoute>
          </Route>

          {/* Default redirect */}
          <Route exact path="/">
            <Redirect to={isAuthenticated ? '/tabs/home' : '/login'} />
          </Route>
        </IonRouterOutlet>
      </IonReactRouter>
    </IonApp>
  );
};

export default App;

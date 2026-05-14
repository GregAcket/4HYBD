import { Redirect, Route } from "react-router-dom";
import {
  IonApp,
  IonRouterOutlet,
  IonTabs,
  setupIonicReact,
} from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import Home from "./pages/Home";
import Tab3 from "./pages/Tab3";
import TabMenu from "./components/tab-menu/TabMenu";
import ProtectedRoute from "./components/ProtectedRoute";
import useAuthStore from "@/store/useAuthStore";

import "@ionic/react/css/core.css";
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";
import "@ionic/react/css/padding.css";
import "@ionic/react/css/float-elements.css";
import "@ionic/react/css/text-alignment.css";
import "@ionic/react/css/text-transformation.css";
import "@ionic/react/css/flex-utils.css";
import "@ionic/react/css/display.css";

import "@ionic/react/css/palettes/dark.system.css";

/* Theme variables */
import "./theme/variables.css";
import Messages from "./pages/Messages";
import Discover from "./pages/Discover";
import Profile from "./pages/Profile";

setupIonicReact();

const App: React.FC = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <IonApp>
      <IonReactRouter>
        <IonRouterOutlet>
          {/* Auth routes */}
          <Route
            exact
            path="/register"
            component={RegisterPage}
          />
          <Route
            exact
            path="/login"
            component={LoginPage}
          />

          {/* Protected tabs */}
          <Route path="/tabs">
            <ProtectedRoute>
              <IonTabs>
                <IonRouterOutlet>
                  <Route
                    exact
                    path="/tabs/home"
                    component={Tab1}
                  />
                  <Route
                    exact
                    path="/tabs/messages"
                    component={Tab2}
                  />
                  <Route
                    exact
                    path="/tabs/discover"
                    component={Tab3}
                  />
                  <Route
                    exact
                    path="/tabs/profile"
                    component={Tab1}
                  />
                  <Route
                    exact
                    path="/tabs"
                  >
                    <Redirect to="/tabs/messages" />
                  </Route>
                </IonRouterOutlet>

                <IonTabBar
                  slot="bottom"
                  style={{ paddingBottom: "8px", height: "64px" }}
                >
                  <IonTabButton
                    tab="home"
                    href="/tabs/home"
                  >
                    <IonIcon icon={homeOutline} />
                    <IonLabel>Home</IonLabel>
                  </IonTabButton>

                  <IonTabButton
                    tab="messages"
                    href="/tabs/messages"
                  >
                    <IonIcon icon={chatbubblesOutline} />
                    <IonLabel>Messages</IonLabel>
                  </IonTabButton>

                  <IonTabButton
                    tab="camera"
                    href="/tabs/camera"
                    style={{ "--color": "#fff" }}
                  >
                    <div
                      style={{
                        background: "var(--color-primary)",
                        borderRadius: "50%",
                        width: "52px",
                        height: "52px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: "4px",
                      }}
                    >
                      <IonIcon
                        icon={cameraOutline}
                        style={{ fontSize: "24px", color: "#fff" }}
                      />
                    </div>
                  </IonTabButton>

                  <IonTabButton
                    tab="discover"
                    href="/tabs/discover"
                  >
                    <IonIcon icon={compassOutline} />
                    <IonLabel>Discover</IonLabel>
                  </IonTabButton>

                  <IonTabButton
                    tab="profile"
                    href="/tabs/profile"
                  >
                    <IonIcon icon={personOutline} />
                    <IonLabel>Profile</IonLabel>
                  </IonTabButton>
                </IonTabBar>
              </IonTabs>
            </ProtectedRoute>
          </Route>

          {/* Default redirect */}
          <Route
            exact
            path="/"
          >
            <Redirect to={isAuthenticated ? "/tabs/messages" : "/login"} />
          </Route>
        </IonRouterOutlet>
      </IonReactRouter>
    </IonApp>
  );
};

export default App;

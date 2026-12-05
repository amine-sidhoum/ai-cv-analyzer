import React, { useState } from "react";
import { StatusBar, StyleSheet, View } from "react-native";
import HomeScreen from "./src/screens/HomeScreen";
import SplashScreen from "./src/screens/SplashScreen";
import { colors } from "./src/theme";

export default function App() {
  const [splashDone, setSplashDone] = useState(false);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Barre d'état transparente : l'en-tête dégradé passe dessous. */}
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* L'écran principal est déjà chargé derrière le splash. */}
      <HomeScreen />

      {!splashDone && (
        <View style={StyleSheet.absoluteFill}>
          <SplashScreen onFinish={() => setSplashDone(true)} />
        </View>
      )}
    </View>
  );
}

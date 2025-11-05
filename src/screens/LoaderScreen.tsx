import React, { useEffect, useMemo, useRef } from "react";
import {
  View,
  StyleSheet,
  ImageBackground,
  Image,
  useWindowDimensions,
  Animated,
  Platform,
} from "react-native";
import { WebView } from "react-native-webview";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import type { RootStackParamList } from "../navigation/RootNavigator"; 

type Nav = StackNavigationProp<RootStackParamList, "Loader">;

const BG = require("../assets/background.png");
const TITLE_IMG = require("../assets/title.png");
const HERO_IMG = require("../assets/onb_top_1.png");


const TITLE_BASE_W = 300;
const TITLE_BASE_H = 230;
const HERO_BASE_W = 450;
const HERO_BASE_H = 520;

const BASE_SHIFT_X = 10; 
const BASE_FIX_Y  = 36;   
const BASE_LOADER_W = 240;
const BASE_LOADER_H = 40;  

const LoaderScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const { width: W, height: H } = useWindowDimensions();

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 900,
      useNativeDriver: true,
    }).start();

    const t = setTimeout(() => navigation.replace("Onboarding"), 3000); 
    return () => clearTimeout(t);
  }, [navigation, fadeAnim]);

  const loaderHtml = useMemo(
    () => `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"/>
<style>
html,body{margin:0;background:transparent}
.wrap{width:100%;height:100%;display:flex;align-items:center;justify-content:center}
.loader{height:15px;aspect-ratio:4;--g:no-repeat radial-gradient(farthest-side,#4319ec 90%,#3604ff);background:var(--g) left,var(--g) right;background-size:25% 100%;display:grid}
.loader:before,.loader:after{content:"";height:inherit;aspect-ratio:1;grid-area:1/1;margin:auto;border-radius:50%;transform-origin:-100% 50%;background:#2600fff8;animation:l49 1s infinite linear}
.loader:after{transform-origin:200% 50%;--s:-1;animation-delay:-.5s}
@keyframes l49{58%,100%{transform:rotate(calc(var(--s,1)*1turn))}}
</style></head><body><div class="wrap"><div class="loader"></div></div></body></html>`,
    []
  );

  const contentW = Math.min(W * 0.9, 420); 
  const titleW = Math.min(W * 0.8, 360);
  const titleH = (TITLE_BASE_H / TITLE_BASE_W) * titleW;

  const heroW = Math.min(W * 0.95, 540);
  const heroH = (HERO_BASE_H / HERO_BASE_W) * heroW;

  const shiftX = (BASE_SHIFT_X / HERO_BASE_W) * heroW;
  const fixY = (BASE_FIX_Y / HERO_BASE_H) * heroH;

  const loaderW = (BASE_LOADER_W / HERO_BASE_W) * heroW;
  const loaderH = Math.max(28, (BASE_LOADER_H / HERO_BASE_H) * heroH);

  const topMargin = Math.max(24, H * 0.06) + 20;

  return (
    <ImageBackground source={BG} resizeMode="cover" style={styles.bg}>
      <Animated.View
        style={{
          flex: 1,
          opacity: fadeAnim,
          transform: [
            {
              translateY: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [12, 0],
              }),
            },
          ],
        }}
      >
    
        <View style={[styles.top, { marginTop: topMargin }]}>
          <Image source={TITLE_IMG} style={{ width: titleW, height: titleH }} resizeMode="contain" />
        </View>

        <View
          style={[
            styles.heroWrap,
            {
              width: heroW,
              height: heroH,
              left: (W - heroW) / 2,
            },
          ]}
        >
          <Image
            source={HERO_IMG}
            resizeMode="contain"
            style={{
              position: "absolute",
              width: heroW,
              height: heroH,
              left: -shiftX,
              bottom: -fixY, 
            }}
          />

          <View
            style={[
              styles.loaderOverlay,
              {
                width: loaderW,
                height: loaderH,
                bottom: Math.max(6, loaderH * 0.15),
              },
            ]}
          >
            <WebView
              originWhitelist={["*"]}
              source={{ html: loaderHtml }}
              style={{ backgroundColor: "transparent" }}
              containerStyle={{ backgroundColor: "transparent" }}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
              showsHorizontalScrollIndicator={false}
            />
          </View>
        </View>
      </Animated.View>
    </ImageBackground>
  );
};

export default LoaderScreen;

const styles = StyleSheet.create({
  bg: { flex: 1 },
  top: { alignItems: "center" },
  heroWrap: {
    position: "absolute",
    bottom: 0,
    alignItems: "center",
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  loaderOverlay: {
    position: "absolute",
    alignSelf: "center",
    overflow: "hidden",
    borderRadius: Platform.select({ ios: 10, android: 6 }),
  },
});
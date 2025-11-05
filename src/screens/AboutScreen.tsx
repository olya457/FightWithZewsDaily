import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  useWindowDimensions,
  Platform,
  Pressable,
  Share,
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const BG = require("../assets/background.png");
const LOGO = require("../assets/logo.png");
const TEMPLE_FRAME = require("../assets/temple_frame.png");
const TITLE_IMG = require("../assets/title.png");
const BTN_SHARE = require("../assets/btn_share.png");

const AboutScreen = () => {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }).start();
  }, [fadeAnim]);

  const contentW = Math.min(width * 0.8, 440);

  const templeW = Math.min(contentW + 80, width - 4);
  const templeH = 495 * (contentW / 340);
  const padTop = templeH * 0.16;
  const padBottom = templeH * 0.18;
  const padSide = templeW * 0.13;

  const titleFS = Math.min(contentW * 0.065, 20);
  const bodyFS = Math.min(contentW * 0.045, 14);
  const btnW = Math.max(84, Math.min(100, contentW * 0.28));
  const btnH = Math.max(48, Math.min(80, contentW * 0.13)); 

  const TITLE_SCALE = 1.35;        
  const TITLE_RATIO = 0.43;        
  const titleImgW = Math.min(contentW * TITLE_SCALE, width - 16);
  const titleImgH = titleImgW * TITLE_RATIO;
  const titleShiftDown = 30;       

  const TAB_BASE = 46;
  const tabBarHeight = TAB_BASE + insets.bottom;

  const onShare = async () => {
    try {
      await Share.share({ message: "My color is Yellow!" });
    } catch {}
  };

  return (
    <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
     
      <View style={[styles.header, { marginTop: 40 + insets.top * 0.2 }]}>
        <Text style={styles.headerTitle}>Welcome to Fight With Zews{"\n"}Daily</Text>
        <Image source={LOGO} style={styles.logo} resizeMode="contain" />
      </View>

      <View style={{ alignItems: "center", marginTop: 8 + titleShiftDown }}>
        <Image source={TITLE_IMG} style={{ width: titleImgW, height: titleImgH }} resizeMode="contain" />
      </View>

      <Animated.View style={{ width: "100%", alignItems: "center", marginTop: 10, opacity: fadeAnim }}>
        <View style={{ width: templeW, height: templeH }}>
          <View style={StyleSheet.absoluteFillObject}>
            <Image source={TEMPLE_FRAME} style={styles.full} resizeMode="contain" />
          </View>

          <View
            style={{
              position: "absolute",
              top: padTop,
              left: padSide,
              right: padSide,
              bottom: padBottom,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={[styles.title, { fontSize: titleFS }]}>About the app</Text>
            <Text style={[styles.body, { fontSize: bodyFS }]}>
              Fight With Zews Daily turns{"\n"} your daily routine into{"\n"} epic battles!
              {"\n"}Choose your enemy — Laziness,{"\n"} Procrastination, or Stress —
              and {"\n"}challenge them by {"\n"}completing tasks.
            </Text>
          </View>

          <View
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 100 + tabBarHeight * 0.15,
              flexDirection: "row",
              justifyContent: "center",
            }}
          >
            <Pressable onPress={onShare} hitSlop={8} style={{ width: btnW, height: btnH, alignItems: "center", justifyContent: "center" }}>
              <Image source={BTN_SHARE} style={{ width: btnW, height: btnH }} resizeMode="contain" />
            </Pressable>
          </View>
        </View>
      </Animated.View>

      <View style={{ height: tabBarHeight * 0.6 }} />
    </ImageBackground>
  );
};

export default AboutScreen;

const styles = StyleSheet.create({
  bg: { flex: 1 },
  header: {
    paddingTop: Platform.select({ ios: 14, android: 8 }) ?? 10,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    color: "#080707ff",
    fontSize: 22,
    fontWeight: "800",
    lineHeight: 24,
    textShadowColor: "rgba(0,0,0,0.35)",
    textShadowRadius: 6,
    textShadowOffset: { width: 0, height: 2 },
  },
  logo: { width: 42, height: 42 },
  full: { width: "100%", height: "100%" },
  title: { color: "#050606ff", fontWeight: "800", textAlign: "center", marginBottom: 6 },
  body: { color: "#060606ff", textAlign: "center", opacity: 0.95, lineHeight: 20 },
});

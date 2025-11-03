import React, { useMemo, useRef, useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  Pressable,
  Platform,
  Animated,
  useWindowDimensions,
} from "react-native";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { RootStackParamList } from "../navigation/RootNavigator";

type Nav = StackNavigationProp<RootStackParamList, "Onboarding">;

const BG = require("../assets/background.png");
const TOP1 = require("../assets/onb_top_1.png");
const TOP2 = require("../assets/onb_top_2.png");
const TOP3 = require("../assets/onb_top_3.png");
const TEMPLE = require("../assets/temple_frame.png");
const BTN_NEXT = require("../assets/btn_next.png");

const TOP_BASE_W = 360;
const TOP_BASE_H = 420;
const TEMPLE_BASE_W = 360;
const TEMPLE_BASE_H = 434;

const OnboardingScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const { width, height } = useWindowDimensions();

  const slides = useMemo(
    () => [
      {
        topImage: TOP1,
        title: "I am Zeus.",
        body: "I grant you the power\nof thunder.\nToday you enter\nthe arena of the spirit.",
        bodyMaxLines: 4,
      },
      {
        topImage: TOP2,
        title: "Choose your enemy:",
        body: "Laziness,\nProcrastination or Stress.\nEvery action\nis a lightning strike.",
        bodyMaxLines: 4,
      },
      {
        topImage: TOP3,
        title: "Win every day.",
        body: "Become a Hero of Olympus.\nI will watch from heaven.",
        bodyMaxLines: 2,
      },
    ],
    []
  );

  const [index, setIndex] = useState(0);
  const s = slides[index];

  const contentW = Math.min(width * 0.9, 360);
  const topW = contentW * 0.84;
  const topH = (TOP_BASE_H / TOP_BASE_W) * topW;
  const templeW = contentW;
  const templeH = (TEMPLE_BASE_H / TEMPLE_BASE_W) * templeW;

  const padX = templeW * 0.13;
  const topFromPediment = templeH * 0.21;
  const bottomReserve = templeH * 0.28;

  const safeBottom = Platform.select({ ios: 20, android: 16 }) ?? 16;

  const TITLE_FS = Math.min(contentW * 0.065, 20);
  const BODY_FS = Math.min(contentW * 0.045, 14);
  const BODY_LH = BODY_FS * 1.35;
  const btnSize = Math.max(48, Math.min(56, contentW * 0.16));

  const appearY = useRef(new Animated.Value(40)).current;
  const appearOpacity = useRef(new Animated.Value(0)).current;

  const runAnimation = useCallback((toValue: number, duration: number, cb?: () => void) => {
    Animated.parallel([
      Animated.timing(appearY, { toValue: toValue === 1 ? 0 : 20, duration, useNativeDriver: true }),
      Animated.timing(appearOpacity, { toValue, duration, useNativeDriver: true }),
    ]).start(cb);
  }, [appearY, appearOpacity]);

  useEffect(() => {
    runAnimation(1, 420);
  }, [index, runAnimation]);

  const onNext = () => {
    if (index < slides.length - 1) {
      runAnimation(0, 220, () => setIndex(i => i + 1));
    } else {
      navigation.replace("Main");
    }
  };

  return (
    <ImageBackground source={BG} resizeMode="cover" style={styles.bg}>
      <Animated.View
        style={{
          transform: [{ translateY: appearY }],
          opacity: appearOpacity,
          width: "100%",
          alignItems: "center",
          flex: 1,
          justifyContent: "flex-start",
        }}
      >
        <View style={{ marginTop: Math.max(12, height * 0.02) }}>
          <Image source={s.topImage} style={{ width: topW, height: topH }} resizeMode="contain" />
        </View>

        <View style={{ marginTop: -templeH * 0.12 }}>
          <View style={{ width: templeW, height: templeH }}>
            <Image source={TEMPLE} style={StyleSheet.absoluteFillObject} resizeMode="contain" />
            <View
              pointerEvents="none"
              style={{
                position: "absolute",
                top: topFromPediment,
                left: padX,
                right: padX,
                bottom: bottomReserve,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={[styles.title, { fontSize: TITLE_FS, marginBottom: 6 }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
              >
                {s.title}
              </Text>
              <Text
                style={[styles.body, { fontSize: BODY_FS, lineHeight: BODY_LH }]}
                numberOfLines={s.bodyMaxLines}
                adjustsFontSizeToFit
                minimumFontScale={0.72}
              >
                {s.body}
              </Text>
            </View>

            <Pressable
              onPress={onNext}
              style={{
                position: "absolute",
                bottom: templeH * 0.06,
                alignSelf: "center",
                width: btnSize,
                height: btnSize,
              }}
            >
              <Image source={BTN_NEXT} style={{ width: "100%", height: "100%" }} resizeMode="contain" />
            </Pressable>
          </View>
        </View>

        <View style={{ height: safeBottom }} />
      </Animated.View>
    </ImageBackground>
  );
};

export default OnboardingScreen;

const styles = StyleSheet.create({
  bg: { flex: 1, alignItems: "center" },
  title: { color: "#000", fontWeight: "800", textAlign: "center" },
  body: { color: "#000", textAlign: "center" },
});

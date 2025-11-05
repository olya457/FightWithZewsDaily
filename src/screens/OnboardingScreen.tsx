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
  LayoutChangeEvent,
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

const OVERLAP_PX_BASE = 80; 

const OVERLAP_PX_MAX_LIFT = 150; 

const CONTENT_SHIFT_DOWN = 100; 

const DESIRED_TEMPLE_W = 360 + 40; 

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
      
        title: "Choose your\nenemy:",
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

  const topW = contentW * 0.9;
  const topH = (TOP_BASE_H / TOP_BASE_W) * topW;

  const templeW = DESIRED_TEMPLE_W; 
  const templeH = (TEMPLE_BASE_H / TEMPLE_BASE_W) * templeW;

  const OVERLAY_TOP = templeH * 0.08 + CONTENT_SHIFT_DOWN; 

  const TITLE_FS = Math.min(contentW * 0.075, 24);
  const BODY_FS = Math.min(contentW * 0.05, 16);
  const BODY_LH = BODY_FS * 1.35;
  const btnSize = Math.max(52, Math.min(64, contentW * 0.2));

  const safeTop = Math.max(12, height * 0.02);
  const safeBottom = Platform.select({ ios: 22, android: 18 }) ?? 18;

  const appearY = useRef(new Animated.Value(40)).current;
  const appearOpacity = useRef(new Animated.Value(0)).current;

  const runAnimation = useCallback(
    (toValue: number, duration: number, cb?: () => void) => {
      Animated.parallel([
        Animated.timing(appearY, { toValue: toValue === 1 ? 0 : 20, duration, useNativeDriver: true }),
        Animated.timing(appearOpacity, { toValue, duration, useNativeDriver: true }),
      ]).start(cb);
    },
    [appearY, appearOpacity]
  );

  useEffect(() => {
    runAnimation(1, 420);
  }, [index, runAnimation]);

  const onNext = () => {
    if (index < slides.length - 1) {
      runAnimation(0, 200, () => setIndex((i) => i + 1));
    } else {
      navigation.replace("Main");
    }
  };

  const [templeTop, setTempleTop] = useState<number | null>(null);
  const onTopImageLayout = (e: LayoutChangeEvent) => {
    const { y, height: h } = e.nativeEvent.layout;
    const bottomY = y + h;                                      
    const desiredTop = bottomY - OVERLAP_PX_MAX_LIFT;           
    setTempleTop(Math.max(desiredTop, safeTop)); 
  };

  return (
    <ImageBackground source={BG} resizeMode="cover" style={styles.bg}>
   
      <Animated.View
        style={{
          transform: [{ translateY: appearY }],
          opacity: appearOpacity,
          width: "100%",
          alignItems: "center",
          paddingTop: safeTop,
          zIndex: 1,
        }}
      >
        <Image
          source={s.topImage}
          style={{ width: topW, height: topH }}
          resizeMode="contain"
          onLayout={onTopImageLayout}
        />
      </Animated.View>

      {!!templeTop && (
        <View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: templeTop, 
            alignItems: "center",
            paddingBottom: safeBottom,
            zIndex: 2, 
          }}
        >
      
          <View style={{ width: templeW, height: templeH, alignItems: "center", justifyContent: "flex-start" }}>
        
            <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
              <Image source={TEMPLE} style={styles.full} resizeMode="contain" />
            </View>

            <View
              style={{
                position: "absolute",
                top: OVERLAY_TOP, 
                left: 0,
                right: 0,
                alignItems: "center",
                zIndex: 3,
                paddingHorizontal: 12,
              }}
            >
              <Text
                style={[
                  styles.title,
                  { fontSize: TITLE_FS, marginBottom: 6, textShadowColor: "rgba(0,0,0,0.25)", textShadowRadius: 4 },
                ]}
            
                numberOfLines={2}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {s.title}
              </Text>

              <Text
                style={[
                  styles.body,
                  { fontSize: BODY_FS, lineHeight: BODY_LH, textShadowColor: "rgba(0,0,0,0.25)", textShadowRadius: 4 },
                ]}
                numberOfLines={s.bodyMaxLines}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {s.body}
              </Text>

              <Pressable
                onPress={onNext}
                style={{
                  marginTop: 12,
                  width: btnSize,
                  height: btnSize,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Image source={BTN_NEXT} style={{ width: "100%", height: "100%" }} resizeMode="contain" />
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </ImageBackground>
  );
};

export default OnboardingScreen;

const styles = StyleSheet.create({
  bg: { flex: 1, alignItems: "center" },
  full: { width: "100%", height: "100%" },
  title: { color: "#000", fontWeight: "800", textAlign: "center" },
  body: { color: "#000", textAlign: "center" },
});
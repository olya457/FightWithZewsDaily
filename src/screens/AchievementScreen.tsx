import React, { useEffect, useMemo, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  Platform,
  Pressable,
  Share,
  ImageSourcePropType,
  Animated,
  useWindowDimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BG = require("../assets/background.png");
const LOGO = require("../assets/logo.png");
const TEMPLE_FRAME = require("../assets/temple_frame.png");
const BTN_NEXT = require("../assets/btn_next.png");
const BTN_SHARE = require("../assets/btn_share.png");

const TROPHY_SPARK = require("../assets/trophy_spark.png");
const TROPHY_ROUTINE = require("../assets/trophy_routine.png");
const TROPHY_LAZY = require("../assets/trophy_lazy.png");
const TROPHY_FOCUS = require("../assets/trophy_focus.png");
const TROPHY_CALM = require("../assets/trophy_calm.png");

type Progress = {
  total: number;
  lazy: number;
  procr: number;
  stress: number;
  lostTotal: number;
  lostLazy: number;
  lostProcr: number;
  lostStress: number;
};

const K_PROGRESS = "zews_progress_v1";
type Ach = { title: string; subtitle: string; image: ImageSourcePropType; completed: boolean };

const AchievementScreen: React.FC = () => {
  const { width, height } = useWindowDimensions();

  const contentW = Math.min(width * 0.92, 460);
  const scale = contentW / 440;

  const templeBaseW = 460;
  const templeBaseH = 445;

  const templeW0 = contentW;
  const templeH0 = templeBaseH * (templeW0 / templeBaseW);

  const templeW = Math.min(templeW0 + 80, width - 2);
  const templeH = templeBaseH * (templeW / templeBaseW);

  const padTopBase = templeH0 * 0.22;
  const padBottomBase = templeH0 * 0.28;
  const padSideBase = templeW0 * 0.13;

  const extraH = Math.max(0, (templeH - templeH0) / 2);
  const extraW = Math.max(0, (templeW - templeW0) / 2);

  const padTop = padTopBase + extraH;
  const padBottom = padBottomBase + extraH;
  const padSide = padSideBase + extraW;

  const titleFs = Math.min(contentW * 0.065, 22);
  const bodyFs = Math.min(contentW * 0.045, 15);

  const shareW = 90 * Math.min(1.15, scale + 0.08);
  const shareH = 44 * Math.min(1.15, scale + 0.08);
  const navBtnSize = Math.max(36, Math.min(48, 40 * (scale + 0.1)));

  const topHeaderMargin = Math.max(20, height * 0.035);

  const trophyW = Math.max(0, contentW * 0.95 - 20);
  const trophyH = Math.max(0, contentW * 0.7 - 20);

  const frameBottomInset = Math.max(40, 54 * scale);
  const frameSideInset = Math.max(36, 52 * scale);

  const RAISE_SHARE_BTN = 40; 

  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState<Progress>({
    total: 0,
    lazy: 0,
    procr: 0,
    stress: 0,
    lostTotal: 0,
    lostLazy: 0,
    lostProcr: 0,
    lostStress: 0,
  });

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const trophyScale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(K_PROGRESS);
        if (raw) setProgress(JSON.parse(raw));
      } catch {}
    })();
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(trophyScale, { toValue: 1, friction: 6, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, trophyScale]);

  const items: Ach[] = useMemo(
    () => [
      { title: "First Spark", subtitle: "Complete the first\n task", image: TROPHY_SPARK, completed: progress.total >= 1 },
      { title: "Thunder Routine", subtitle: "Complete 10 daily\n battles.", image: TROPHY_ROUTINE, completed: progress.total >= 10 },
      { title: "Lazy Crusher", subtitle: "Defeat Laziness 5 times.", image: TROPHY_LAZY, completed: progress.lazy >= 5 },
      { title: "Focus Keeper", subtitle: "Defeat Procrastination\n 5 times.", image: TROPHY_FOCUS, completed: progress.procr >= 5 },
      { title: "Calm Master", subtitle: "Defeat Stress 5 times.", image: TROPHY_CALM, completed: progress.stress >= 5 },
    ],
    [progress]
  );

  const item = items[index % items.length];
  const next = () => setIndex((i) => (i + 1) % items.length);

  const onShare = async () => {
    try {
      await Share.share({ message: item.title });
    } catch {}
  };

  return (
    <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
   
      <View style={[styles.header, { marginTop: topHeaderMargin }]}>
        <Text style={[styles.headerTitle, { fontSize: Math.min(24, 20 + scale * 2) }]}>
          Welcome to Fight With Zews{"\n"}Daily
        </Text>
        <Image source={LOGO} style={{ width: 42 * scale, height: 42 * scale }} resizeMode="contain" />
      </View>

      <Animated.View style={[styles.trophyWrap, { opacity: fadeAnim, transform: [{ scale: trophyScale }] }]}>
        <Image
          source={item.image}
          style={[{ width: trophyW, height: trophyH }, !item.completed && { opacity: 0.45 }]}
          resizeMode="contain"
        />
      </Animated.View>

      <Animated.View style={[styles.center, { opacity: fadeAnim, marginTop: 2 * scale }]}>
        <View style={{ width: templeW, height: templeH }}>
          <View style={StyleSheet.absoluteFill}>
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
            <Text style={[styles.title, { fontSize: titleFs, color: "#000" }]} numberOfLines={1} adjustsFontSizeToFit>
              {item.title}
            </Text>
            <Text
              style={[
                styles.body,
                { fontSize: bodyFs, lineHeight: Math.max(18, bodyFs * 1.35), color: "#000" },
              ]}
              numberOfLines={3}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              {item.subtitle}
            </Text>
          </View>

          <View
            style={{
              position: "absolute",
              left: frameSideInset,
              right: frameSideInset,
              bottom: frameBottomInset + RAISE_SHARE_BTN,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              zIndex: 3, 
            }}
          >
            {item.completed ? (
              <Pressable
                onPress={onShare}
                hitSlop={8}
                style={{ width: shareW, height: shareH, alignItems: "center", justifyContent: "center" }}
              >
                <Image source={BTN_SHARE} style={{ width: shareW, height: shareH }} resizeMode="contain" />
              </Pressable>
            ) : (
              <View style={{ width: shareW, height: shareH }} />
            )}

            <Pressable
              onPress={next}
              hitSlop={8}
              style={{
                width: navBtnSize,
                height: navBtnSize,
                alignItems: "center",
                justifyContent: "center",
                transform: [{ translateX: -80 }],
              }}
            >
              <Image source={BTN_NEXT} style={{ width: navBtnSize, height: navBtnSize }} resizeMode="contain" />
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </ImageBackground>
  );
};

export default AchievementScreen;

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
    color: "#000",
    fontWeight: "800",
    lineHeight: 24,
    textShadowColor: "rgba(0,0,0,0.2)",
    textShadowRadius: 4,
    textShadowOffset: { width: 0, height: 1 },
  },
  trophyWrap: { alignItems: "center", marginTop: 8 },
  center: { width: "100%", alignItems: "center" },
  full: { width: "100%", height: "100%" },
  title: { fontWeight: "800", textAlign: "center", marginBottom: 16 },
  body: { textAlign: "center", opacity: 0.95 },
});

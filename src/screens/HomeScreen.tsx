import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  Dimensions,
  Pressable,
  Platform,
  Share,
  ImageSourcePropType,
  Animated,
  Easing,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

const BG = require("../assets/background.png");
const LOGO = require("../assets/logo.png");
const BTN_BACK = require("../assets/btn_back.png");
const BTN_NEXT = require("../assets/btn_next.png");
const BTN_FIGHT = require("../assets/btn_fight.png");
const BTN_START = require("../assets/btn_start.png");
const BTN_DONE = require("../assets/btn_done.png");
const BTN_CLOSE_X = require("../assets/btn_close_x.png");
const BTN_SHARE = require("../assets/btn_share.png");
const TEMPLE_FRAME = require("../assets/temple_frame.png");
const TIMER_PLACEHOLDER = require("../assets/timer_placeholder.png");
const MAN_LAZY = require("../assets/man_lazy.png");
const MAN_PROCR = require("../assets/man_procr.png");
const MAN_STRESS = require("../assets/man_stress.png");
const ZEUS = require("../assets/zeus.png");

const CONTENT_W = Math.min(width * 0.92, 390);

const TOP_CHAR_W = CONTENT_W * 0.9;
const TOP_CHAR_H = TOP_CHAR_W * 1.06;

const BASE_TEMPLE_H = Math.min(Math.max(520, height * 0.56), 640);
const TEMPLE_H = Math.max(BASE_TEMPLE_H - 20, 400);

const DESIRED_TEMPLE_W = 360 + 40; 
const TEMPLE_W = Math.min(DESIRED_TEMPLE_W, width - 4); 

const TEMPLE_OVERLAP = 36;

const PAD_TOP = TEMPLE_H * 0.16;
const PAD_BOTTOM = TEMPLE_H * 0.18;
const PAD_SIDE = TEMPLE_W * 0.10;

const TITLE_FS = Math.min(CONTENT_W * 0.068, 22);
const BODY_FS = Math.min(CONTENT_W * 0.046, 15);
const SIZE_ICON = 40;
const SIZE_LG = 56;
const WIDE_W = 96;
const WIDE_H = 46;

const RESERVED_NAV = 84;

const LIFT_TEMPLE_UP = 80;

type Enemy = "lazy" | "procr" | "stress";
type Variant = "category" | "task" | "timer" | "result";
type Task = { text: string; minutes: number };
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

const ensureProgressShape = (p: Partial<Progress> | null): Progress => ({
  total: p?.total ?? 0,
  lazy: p?.lazy ?? 0,
  procr: p?.procr ?? 0,
  stress: p?.stress ?? 0,
  lostTotal: p?.lostTotal ?? 0,
  lostLazy: p?.lostLazy ?? 0,
  lostProcr: p?.lostProcr ?? 0,
  lostStress: p?.lostStress ?? 0,
});
const readProgress = async (): Promise<Progress> => {
  try {
    const raw = await AsyncStorage.getItem(K_PROGRESS);
    return ensureProgressShape(raw ? JSON.parse(raw) : null);
  } catch {
    return ensureProgressShape(null);
  }
};
const writeProgress = async (p: Progress) => {
  try {
    await AsyncStorage.setItem(K_PROGRESS, JSON.stringify(p));
  } catch {}
};

const TASKS: Record<Enemy, Task[]> = {
  lazy: [
    { text: "Do 10 sit-ups", minutes: 3 },
    { text: "Walk for 5 minutes", minutes: 5 },
    { text: "Drink a glass of water", minutes: 2 },
    { text: "Make your bed", minutes: 3 },
    { text: "Turn off your phone for the duration of the action", minutes: 10 },
    { text: "Start a task you’ve been putting off", minutes: 15 },
    { text: "Clean up your desk", minutes: 7 },
    { text: "Go out to the balcony or window, take a deep breath", minutes: 2 },
    { text: "Stretch", minutes: 5 },
    { text: "Smile in the mirror", minutes: 1 },
    { text: "Prepare things for tomorrow", minutes: 8 },
    { text: "Write one goal for the day", minutes: 3 },
    { text: "Turn off the music and sit in silence", minutes: 5 },
    { text: "Turn on your favorite song and dance", minutes: 4 },
    { text: "Make a cup of tea without rushing", minutes: 6 },
    { text: "Wash your face with cold water", minutes: 1 },
    { text: "Take 5 deep breaths", minutes: 2 },
    { text: "Read one page of a book", minutes: 5 },
    { text: "Walk up and down a few stairs", minutes: 3 },
    { text: "Write down what you are grateful for today", minutes: 5 },
  ],
  procr: [
    { text: "Set a timer for focus", minutes: 15 },
    { text: "Close all tabs except the necessary ones", minutes: 2 },
    { text: "Complete one item from To-Do", minutes: 10 },
    { text: "Put your phone away from the table", minutes: 1 },
    { text: "Write a short action plan", minutes: 5 },
    { text: "Start with the smallest step", minutes: 3 },
    { text: "Turn off music with lyrics", minutes: 1 },
    { text: "Take a breather", minutes: 3 },
    { text: "Work standing up", minutes: 10 },
    { text: "Write down ideas without editing", minutes: 7 },
    { text: "Remember why you’re doing it", minutes: 2 },
    { text: "Check the result of the previous day", minutes: 5 },
    { text: "Try the “one action” method", minutes: 5 },
    { text: "Start the most unpleasant task", minutes: 15 },
    { text: "Turn off notifications", minutes: 2 },
    { text: "Set priority #1", minutes: 3 },
    { text: "Make a small reward after completion", minutes: 1 },
    { text: "Leave a reminder about tomorrow’s goal", minutes: 3 },
    { text: "Finish the action you started", minutes: 10 },
    { text: "Thank yourself out loud", minutes: 1 },
  ],
  stress: [
    { text: "Box breathing 4-4-4-4", minutes: 3 },
    { text: "5-4-3-2-1 grounding (name senses)", minutes: 3 },
    { text: "Progressive muscle relaxation (shoulders, jaw, hands)", minutes: 5 },
    { text: "Slow walk, focus on breath", minutes: 5 },
    { text: "Neck & shoulder stretch", minutes: 3 },
    { text: "Listen to a calm track with eyes closed", minutes: 4 },
    { text: "Tidy a small area (10 items back to place)", minutes: 4 },
    { text: "Drink warm water or tea", minutes: 3 },
    { text: "Write 3 worries → reframe with one helpful thought", minutes: 5 },
    { text: "Step outside for fresh air", minutes: 2 },
    { text: "Turn off notifications", minutes: 10 },
    { text: "Visualize a safe quiet place", minutes: 3 },
    { text: "List: what I can control / can’t control", minutes: 6 },
    { text: "Sit upright, relax shoulders, breathe slow", minutes: 1 },
    { text: "Count backwards from 100 by 3", minutes: 2 },
    { text: "Hand-on-heart breathing", minutes: 2 },
    { text: "Child’s pose or forward fold", minutes: 3 },
    { text: "Declutter phone/desktop (5 icons)", minutes: 4 },
    { text: "Gratitude: 3 things right now", minutes: 3 },
    { text: "Gentle face massage (jaw & temples)", minutes: 2 },
  ],
};

const ENEMIES: Record<Enemy, { title: string; body: string; img: ImageSourcePropType }> = {
  lazy: {
    title: "Laziness",
    body:
      "Laziness challenges you to \ntake action—you’ll \nbe challenged \nwith tasks that will\nget you moving, get up, \nand start your day\nwith energy.",
    img: MAN_LAZY,
  },
  procr: {
    title: "Procrastination\nChallenge", 
    body:
      "Procrastination tests \nyour focus—\nyou need to focus, \nblock out distractions,\nand get things done.",
    img: MAN_PROCR,
  },
  stress: {
    title: "Stress",
    body:
      "Stress tests your \ncalm—tasks will help you\nregain balance, breathe \nmore deeply, and\nregain control.",
    img: MAN_STRESS,
  },
};

const SquareBtn: React.FC<{
  src: ImageSourcePropType;
  size?: number;
  onPress?: () => void;
  testID: string;
  label: string;
  disabled?: boolean;
}> = ({ src, size = SIZE_ICON, onPress, testID, label, disabled }) => (
  <Pressable
    onPress={disabled ? undefined : onPress}
    hitSlop={8}
    accessibilityRole="button"
    accessibilityLabel={label}
    testID={testID}
    style={{ width: size, height: size, alignItems: "center", justifyContent: "center", opacity: disabled ? 0.4 : 1 }}
  >
    <Image source={src} style={{ width: size, height: size }} resizeMode="contain" />
  </Pressable>
);

const WideBtn: React.FC<{
  src: ImageSourcePropType;
  onPress?: () => void;
  testID: string;
  label: string;
  disabled?: boolean;
}> = ({ src, onPress, testID, label, disabled }) => (
  <Pressable
    onPress={disabled ? undefined : onPress}
    hitSlop={8}
    accessibilityRole="button"
    accessibilityLabel={label}
    testID={testID}
    style={{ width: WIDE_W, height: WIDE_H, alignItems: "center", justifyContent: "center", opacity: disabled ? 0.4 : 1 }}
  >
    <Image source={src} style={{ width: WIDE_W, height: WIDE_H }} resizeMode="contain" />
  </Pressable>
);

const HomeScreen: React.FC = () => {
  const insets = useSafeAreaInsets();

  const [variant, setVariant] = useState<Variant>("category");
  const [enemyIx, setEnemyIx] = useState(0);
  const enemy: Enemy = (["lazy", "procr", "stress"] as Enemy[])[enemyIx];
  const data = useMemo(() => ENEMIES[enemy], [enemy]);

  const [taskIndex, setTaskIndex] = useState(0);
  const tasks = TASKS[enemy];
  const currentTask: Task | undefined = tasks[taskIndex];

  const [seconds, setSeconds] = useState(120);
  const [battleStarted, setBattleStarted] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const fadeHeader = useRef(new Animated.Value(0)).current;
  const fadeChar = useRef(new Animated.Value(0)).current;
  const fadeTemple = useRef(new Animated.Value(0)).current;
  const fadeContent = useRef(new Animated.Value(0)).current;

  const runIntro = () => {
    fadeHeader.setValue(0);
    fadeChar.setValue(0);
    fadeTemple.setValue(0);
    Animated.stagger(120, [
      Animated.timing(fadeHeader, { toValue: 1, duration: 350, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(fadeChar, { toValue: 1, duration: 350, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(fadeTemple, { toValue: 1, duration: 350, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start(() => {
      fadeContent.setValue(0);
      Animated.timing(fadeContent, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    });
  };
  useEffect(runIntro, []);

  useEffect(() => {
    fadeContent.setValue(0);
    Animated.timing(fadeContent, { toValue: 1, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [variant, enemyIx, taskIndex]);

  useEffect(() => {
    if (variant === "timer" && currentTask) {
      setSeconds(currentTask.minutes * 60);
      setBattleStarted(true);
      if (intervalRef.current !== null) clearInterval(intervalRef.current);
      const id = (setInterval(() => {
        setSeconds((s) => (s <= 1 ? 0 : s - 1));
      }, 1000) as unknown) as number;
      intervalRef.current = id;
    } else {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [variant, taskIndex, enemy]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  const doneEnabled = seconds === 0;

  const goPrevEnemy = () => {
    setEnemyIx((i) => (i + 2) % 3);
    setTaskIndex(0);
  };
  const goNextEnemy = () => {
    setEnemyIx((i) => (i + 1) % 3);
    setTaskIndex(0);
  };
  const onFight = () => {
    setTaskIndex(0);
    setVariant("task");
  };
  const onStart = () => setVariant("timer");

  const commitWin = async () => {
    const p = await readProgress();
    const upd: Progress = {
      ...p,
      total: p.total + 1,
      lazy: p.lazy + (enemy === "lazy" ? 1 : 0),
      procr: p.procr + (enemy === "procr" ? 1 : 0),
      stress: p.stress + (enemy === "stress" ? 1 : 0),
    };
    await writeProgress(upd);
  };
  const commitLoss = async () => {
    const p = await readProgress();
    const upd: Progress = {
      ...p,
      lostTotal: p.lostTotal + 1,
      lostLazy: p.lostLazy + (enemy === "lazy" ? 1 : 0),
      lostProcr: p.lostProcr + (enemy === "procr" ? 1 : 0),
      lostStress: p.lostStress + (enemy === "stress" ? 1 : 0),
    };
    await writeProgress(upd);
  };

  const onDone = async () => {
    if (!doneEnabled) return;
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    await commitWin();
    setBattleStarted(false);
    setVariant("result");
  };

  const onClose = async () => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (battleStarted && seconds > 0) {
      await commitLoss();
    }
    setBattleStarted(false);
    setVariant("task");
  };

  const onBackInFrame = () => {
    if (variant === "category") goPrevEnemy();
    else if (variant === "task") setVariant("category");
    else if (variant === "result") setVariant("task");
  };
  const onNextInFrame = () => {
    if (variant === "category") goNextEnemy();
    else if (variant === "task") setTaskIndex((i) => (i + 1) % tasks.length);
  };
  const onShare = async () => {
    try {
      await Share.share({ message: "My color is Yellow!" });
    } catch {}
  };

  const bottomReserve = (insets.bottom || 0) + RESERVED_NAV;

  return (
    <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
      <Animated.View
        style={[
          styles.header,
          {
            paddingTop: (Platform.select({ ios: 14, android: 8 }) ?? 10) + insets.top + 30,
            opacity: fadeHeader,
            transform: [{ translateY: fadeHeader.interpolate({ inputRange: [0, 1], outputRange: [-8, 0] }) }],
          },
        ]}
      >
        <Text style={styles.headerTitle}>Welcome to Fight With Zews{"\n"}Daily</Text>
        <Image source={LOGO} style={styles.logo} resizeMode="contain" />
      </Animated.View>

      <Animated.View
        style={[
          styles.characterWrap,
          {
            marginTop: -16, 
            zIndex: 1,
            opacity: fadeChar,
            transform: [{ translateY: fadeChar.interpolate({ inputRange: [0, 1], outputRange: [-10, 0] }) }],
          },
        ]}
      >
        <Image source={variant === "result" ? ZEUS : data.img} style={{ width: TOP_CHAR_W, height: TOP_CHAR_H }} resizeMode="contain" />
      </Animated.View>

      <Animated.View
        style={[
          styles.center,
          {
            marginTop: -52 - TEMPLE_OVERLAP - LIFT_TEMPLE_UP,
            zIndex: 2,
            paddingBottom: bottomReserve,
            opacity: fadeTemple,
            transform: [{ translateY: fadeTemple.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
          },
        ]}
      >
        <View style={{ width: TEMPLE_W, height: TEMPLE_H }}>
          <View style={StyleSheet.absoluteFill}>
            <Image source={TEMPLE_FRAME} style={styles.fullImage} resizeMode="contain" />
          </View>

          <Animated.View
            style={{
              position: "absolute",
              top: PAD_TOP,
              left: PAD_SIDE,
              right: PAD_SIDE,
              bottom: PAD_BOTTOM,
              alignItems: "center",
              justifyContent: "center",
              opacity: fadeContent,
              transform: [{ translateY: fadeContent.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
            }}
          >
            {variant === "category" && (
              <>
                <Text style={styles.smallOver}>Choose an opponent</Text>
                <Text style={[styles.title, { fontSize: TITLE_FS }]} numberOfLines={1}>
                  {data.title}
                </Text>
          
                <Text style={[styles.body, { fontSize: BODY_FS }]} numberOfLines={6}>
                  {data.body}
                </Text>
              </>
            )}

            {variant === "task" && currentTask && (
              <>
                <Text 
                  style={[styles.title, { fontSize: TITLE_FS }]} 
                  numberOfLines={enemy === 'procr' ? 2 : 1}
                >
                  {data.title}
                </Text>
                <Text style={[styles.body, { fontSize: BODY_FS, marginBottom: 6 }]} numberOfLines={3}>
                  {currentTask.text}
                </Text>
                <Text style={[styles.smallOver, { marginTop: 2 }]}>Time: {currentTask.minutes} min</Text>
              </>
            )}

            {variant === "timer" && (
              <View style={styles.timerWrap}>
                <Image source={TIMER_PLACEHOLDER} style={{ width: WIDE_W, height: WIDE_H }} resizeMode="contain" />
                <Text style={styles.timerText}>
                  {mm}:{ss}
                </Text>
              </View>
            )}

            {variant === "result" && (
              <>
                <Text style={[styles.title, { fontSize: TITLE_FS }]} numberOfLines={1}>
                  Result
                </Text>
                <Text style={[styles.body, { fontSize: BODY_FS }]} numberOfLines={4}>
                  Congratulations!{"\n"}You showed your{"\n"}strength and won this{"\n"}battle.
                </Text>
              </>
            )}
          </Animated.View>

          {variant === "category" && (
            <Animated.View
              style={[
                styles.frameButtons,
                {
                  bottom: 120, 
                  opacity: fadeContent,
                  transform: [{ translateY: fadeContent.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
                },
              ]}
            >
              <SquareBtn src={BTN_BACK} onPress={onBackInFrame} testID="btn-back" label="Back" />
              <View style={{ width: 10 }} />
              <SquareBtn src={BTN_FIGHT} size={SIZE_LG} onPress={onFight} testID="btn-fight" label="Fight" />
              <View style={{ width: 10 }} />
              <SquareBtn src={BTN_NEXT} onPress={onNextInFrame} testID="btn-next" label="Next" />
            </Animated.View>
          )}

          {variant === "task" && (
            <Animated.View
              style={[
                styles.frameButtons,
                {
                  bottom: 120, 
                  opacity: fadeContent,
                  transform: [{ translateY: fadeContent.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
                },
              ]}
            >
              <SquareBtn src={BTN_BACK} onPress={onBackInFrame} testID="btn-back" label="Back" />
              <View style={{ width: 10 }} />
              <SquareBtn src={BTN_START} size={SIZE_LG} onPress={onStart} testID="btn-start" label="Start" />
              <View style={{ width: 10 }} />
              <SquareBtn src={BTN_NEXT} onPress={onNextInFrame} testID="btn-next" label="Next task" />
            </Animated.View>
          )}

          {variant === "timer" && (
            <Animated.View
              style={[
                styles.frameButtonsTimer,
                {
                  bottom: 120, 
                  opacity: fadeContent,
                  transform: [{ translateY: fadeContent.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
                },
              ]}
            >
              <View style={styles.timerButtonsRow}>
                <WideBtn src={BTN_DONE} onPress={onDone} testID="btn-done" label="Done" disabled={!doneEnabled} />
                <View style={{ width: 10 }} />
                <SquareBtn src={BTN_CLOSE_X} onPress={onClose} testID="btn-close-x" label="Close" />
              </View>
            </Animated.View>
          )}

          {variant === "result" && (
            <Animated.View
              style={[
                styles.frameButtons,
                {
                
                  bottom: 120, 
                  opacity: fadeContent,
                  transform: [{ translateY: fadeContent.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
                },
              ]}
            >
              <SquareBtn src={BTN_BACK} onPress={onBackInFrame} testID="btn-back" label="Back" />
              <View style={{ width: 10 }} />
              <WideBtn src={BTN_SHARE} onPress={onShare} testID="btn-share" label="Share" />
            </Animated.View>
          )}
        </View>
      </Animated.View>
    </ImageBackground>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  bg: { flex: 1 },

  header: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    color: "#000",
    fontSize: 22,
    fontWeight: "800",
    lineHeight: 24,
    textShadowColor: "transparent",
  },
  logo: { width: 42, height: 42 },

  characterWrap: { alignItems: "center" },
  center: { width: "100%", alignItems: "center" },

  fullImage: { width: "100%", height: "100%" },

  smallOver: { color: "#000", fontSize: 11, marginBottom: 6, opacity: 0.8, textAlign: "center" },
  title: { color: "#000", fontWeight: "800", textAlign: "center", marginBottom: 6 },
  body: { color: "#000", textAlign: "center", opacity: 0.95 },

  timerWrap: { width: WIDE_W, height: WIDE_H, alignItems: "center", justifyContent: "center" },
  timerText: { position: "absolute", fontWeight: "800", color: "#000", letterSpacing: 0.5 },

  frameButtons: {
    position: "absolute",
    left: 62,
    right: 62,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center", 
  },
  frameButtonsTimer: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  timerButtonsRow: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
});
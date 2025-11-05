import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  Platform,
  Pressable,
  Share,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BG = require("../assets/background.png");
const LOGO = require("../assets/logo.png");
const TEMPLE_FRAME = require("../assets/temple_frame.png");
const BTN_NEXT = require("../assets/btn_next.png");
const BTN_SHARE = require("../assets/btn_share.png");
const MAN_LAZY = require("../assets/man_lazy.png");
const MAN_PROCR = require("../assets/man_procr.png");
const MAN_STRESS = require("../assets/man_stress.png");

type EnemyKey = "lazy" | "procr" | "stress";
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

const ENEMY_INFO: Record<EnemyKey, { title: string; img: any }> = {
  lazy: { title: "Laziness", img: MAN_LAZY },
  procr: { title: "Procrastination", img: MAN_PROCR },
  stress: { title: "Stress", img: MAN_STRESS },
};

const StatisticsScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const contentW = Math.min(width * 0.92, 480);
  const scale = contentW / 440;

  const EXTRA_HOUSE_W = 80;

  const templeBaseW = 560;
  const templeBaseH = 545;

  const templeW = Math.min(contentW + EXTRA_HOUSE_W, width - 2);
  const templeH = templeBaseH * (templeW / templeBaseW);

  const padTop = templeH * 0.22;
  const padBottom = templeH * 0.28;
  const padSide = templeW * 0.13;

  const titleFs = Math.min(contentW * 0.065, 22);
  const bodyFs = Math.min(contentW * 0.045, 15);

  const shareWBase = 90 * Math.min(1.15, scale + 0.08);
  const shareHBase = 44 * Math.min(1.15, scale + 0.08);
  const shareW = Math.max(36, shareWBase - 10);
  const shareH = Math.max(28, shareHBase - 10);

  const navBtnSize = Math.max(36, Math.min(48, 40 * (scale + 0.1)));

  const topHeaderMargin = Math.max(16 + insets.top * 0.6, height * 0.03);
  const charW = contentW * 0.86;
  const charH = charW * 1.06;

  const overlap = Math.max(60, 80 * scale);

  const TAB_BASE = 86;
  const tabBarHeight = TAB_BASE + insets.bottom;

  const frameBottomInsetBase = Math.max(40, 54 * scale) + tabBarHeight * 0.45;
  const frameBottomInset = Math.max(0, frameBottomInsetBase - 50);
  const frameSideInset = Math.max(36, 52 * scale);
  const gap = Math.max(8, 32 * scale - 20);

  const RAISE_BTNS_PX = 60;

  const [ix, setIx] = useState(0);
  const key = (["lazy", "procr", "stress"] as EnemyKey[])[ix];

  const [p, setP] = useState<Progress>({
    total: 0,
    lazy: 0,
    procr: 0,
    stress: 0,
    lostTotal: 0,
    lostLazy: 0,
    lostProcr: 0,
    lostStress: 0,
  });

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(K_PROGRESS);
        if (raw) setP(JSON.parse(raw));
      } catch {}
    })();
  }, []);

  const stats = useMemo(() => {
    const wins = key === "lazy" ? p.lazy : key === "procr" ? p.procr : p.stress;
    const losses = key === "lazy" ? p.lostLazy : key === "procr" ? p.lostProcr : p.lostStress;
    return { wins, losses, total: wins + losses };
  }, [p, key]);

  const next = () => setIx((i) => (i + 1) % 3);

  const onShare = async () => {
    try {
      await Share.share({
        message: `${ENEMY_INFO[key].title} — Total: ${stats.total}, Won: ${stats.wins}, Lost: ${stats.losses}`,
      });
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

      <View style={styles.characterWrap}>
        <Image source={ENEMY_INFO[key].img} style={{ width: charW, height: charH }} resizeMode="contain" />
      </View>

      <View style={[styles.center, { marginTop: -overlap }]}>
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
            <Text style={[styles.title, { fontSize: titleFs }]} numberOfLines={1}>
              {ENEMY_INFO[key].title}
            </Text>

            <View style={{ alignItems: "center", marginTop: 8 }}>
              <Text style={[styles.rowText, { fontSize: bodyFs }]}>
                Total battles: <Text style={styles.bold}>{stats.total}</Text>
              </Text>
              <Text style={[styles.rowText, { fontSize: bodyFs }]}>
                Battles won: <Text style={styles.bold}>{stats.wins}</Text>
              </Text>
              <Text style={[styles.rowText, { fontSize: bodyFs }]}>
                Lost battles: <Text style={styles.bold}>{stats.losses}</Text>
              </Text>
            </View>
          </View>

    
          <View
            style={{
              position: "absolute",
              left: frameSideInset,
              right: frameSideInset,
              bottom: frameBottomInset + RAISE_BTNS_PX,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
              elevation: 10,
            }}
          >
            <Pressable
              onPress={onShare}
              hitSlop={8}
              style={{ width: shareW, height: shareH, alignItems: "center", justifyContent: "center" }}
            >
              <Image source={BTN_SHARE} style={{ width: shareW, height: shareH }} resizeMode="contain" />
            </Pressable>

            <View style={{ width: gap }} />

            <Pressable
              onPress={next}
              hitSlop={8}
              style={{ width: navBtnSize, height: navBtnSize, alignItems: "center", justifyContent: "center" }}
            >
              <Image source={BTN_NEXT} style={{ width: navBtnSize, height: navBtnSize }} resizeMode="contain" />
            </Pressable>
          </View>
        </View>
      </View>

      <View style={{ height: tabBarHeight * 0.8 }} />
    </ImageBackground>
  );
};

export default StatisticsScreen;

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
    color: "#090909ff",
    fontWeight: "800",
    lineHeight: 24,
    textShadowColor: "rgba(0,0,0,0.35)",
    textShadowRadius: 6,
    textShadowOffset: { width: 0, height: 2 },
  },
  characterWrap: { alignItems: "center", marginTop: 8, zIndex: 1 },
  center: { width: "100%", alignItems: "center", zIndex: 2 },
  full: { width: "100%", height: "100%" },
  title: { color: "#080809ff", fontWeight: "800", textAlign: "center" },
  rowText: { color: "#090909ff", marginTop: 8, textAlign: "center" },
  bold: { fontWeight: "800", color: "#0f0f10ff" },
});

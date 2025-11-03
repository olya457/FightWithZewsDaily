import React from "react";
import { View, Image } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import HomeScreen from "../screens/HomeScreen";
import AchievementScreen from "../screens/AchievementScreen";
import StatisticsNoDataScreen from "../screens/StatisticsNoDataScreen";
import AboutScreen from "../screens/AboutScreen";

export type TabParamList = {
  Home: undefined;
  Achievement: undefined;
  Statistics: undefined;
  About: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

const ICON_HOME_ACTIVE   = require("../assets/tab_home_active.png");
const ICON_HOME_INACTIVE = require("../assets/tab_home.png");
const ICON_ACH_ACTIVE    = require("../assets/tab_ach_active.png");
const ICON_ACH_INACTIVE  = require("../assets/tab_ach.png");
const ICON_STATS_ACTIVE   = require("../assets/tab_stats_active.png");
const ICON_STATS_INACTIVE = require("../assets/tab_stats.png");
const ICON_ABOUT_ACTIVE   = require("../assets/tab_about_active.png");
const ICON_ABOUT_INACTIVE = require("../assets/tab_about.png");

const TabIcon = ({ focused, active, inactive }: { focused: boolean; active: any; inactive: any }) => (
  <Image source={focused ? active : inactive} style={{ width: 75, height: 75 }} resizeMode="contain" />
);

const TabNavigator: React.FC = () => {
  const insets = useSafeAreaInsets();
  const BASE = 86;
  const HEIGHT = BASE + insets.bottom;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: "transparent",
          borderTopWidth: 0,
          elevation: 0,
          shadowOpacity: 0,
          height: HEIGHT,
          paddingBottom: insets.bottom,
          paddingTop: 2,
        },
        tabBarBackground: () => <View style={{ flex: 1, backgroundColor: "transparent" }} />,
        tabBarItemStyle: { paddingTop: 20 }, 
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} active={ICON_HOME_ACTIVE} inactive={ICON_HOME_INACTIVE} /> }}
      />
      <Tab.Screen
        name="Achievement"
        component={AchievementScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} active={ICON_ACH_ACTIVE} inactive={ICON_ACH_INACTIVE} /> }}
      />
      <Tab.Screen
        name="Statistics"
        component={StatisticsNoDataScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} active={ICON_STATS_ACTIVE} inactive={ICON_STATS_INACTIVE} /> }}
      />
      <Tab.Screen
        name="About"
        component={AboutScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} active={ICON_ABOUT_ACTIVE} inactive={ICON_ABOUT_INACTIVE} /> }}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;

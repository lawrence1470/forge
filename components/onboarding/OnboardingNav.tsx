import { icons } from "lucide-react-native";
import { MotiProps, MotiView } from "moti";
import { motifySvg } from "moti/svg";
import { Pressable, View, StyleSheet } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  LayoutAnimationConfig,
  LinearTransition,
} from "react-native-reanimated";
import { Brand, Spacing } from "@/constants/theme";

// Types - use string to avoid strict type checking with dynamic icon names
type AnimatedIconProps = {
  name: string;
  color?: string;
  size?: number;
} & MotiProps;

// Step configuration with Lucide icons (matches STEP_ORDER in onboarding.tsx)
const STEP_CONFIG: { icon: string; label: string }[] = [
  { icon: "Target", label: "GOAL" },           // fitness_goal
  { icon: "TrendingUp", label: "EXPERIENCE" }, // experience
  { icon: "Calendar", label: "SCHEDULE" },     // schedule
  { icon: "Dumbbell", label: "EQUIPMENT" },    // equipment
  { icon: "Focus", label: "FOCUS" },           // focus_areas
  { icon: "Scale", label: "STATS" },           // body_stats
  { icon: "ShieldCheck", label: "LIMITS" },    // limitations
];

// Constants - compact spacing
const _spacing = 3;
const layoutAnimation = LinearTransition.springify().damping(80).stiffness(200);
const entering = FadeIn.springify().damping(80).stiffness(200);
const exiting = FadeOut.springify().damping(80).stiffness(200);

function AnimatedIcon({
  name,
  color = "#000",
  size = 18,
  ...rest
}: AnimatedIconProps) {
  const IconComponent = icons[name as keyof typeof icons];
  if (!IconComponent) return null;
  // @ts-ignore - motifySvg type issue
  const LucideIcon = motifySvg(IconComponent)();
  return <LucideIcon color={color} size={size} {...rest} />;
}

interface OnboardingNavProps {
  currentStep: number;
  totalSteps: number;
  onBack?: () => void;
}

export function OnboardingNav({
  currentStep,
  totalSteps,
  onBack,
}: OnboardingNavProps) {
  const stepIndex = currentStep - 1; // Convert 1-based to 0-based

  return (
    <View style={styles.container}>
      {/* Back button (Arrow) - always visible */}
      <Pressable
        style={({ pressed }) => [
          styles.backButton,
          pressed && styles.pressed,
          !onBack && styles.backButtonDisabled,
        ]}
        onPress={onBack}
        disabled={!onBack}
      >
        <AnimatedIcon
          name="ArrowLeft"
          size={22}
          color={onBack ? "#fff" : "#555"}
        />
      </Pressable>

      {/* Step indicator tabs - right aligned like the example */}
      <View style={styles.tabsWrapper}>
        <Animated.View style={styles.stepsContainer} layout={layoutAnimation}>
          {STEP_CONFIG.slice(0, totalSteps).map((step, index) => {
            const isActive = index === stepIndex;
            const isCompleted = index < stepIndex;

            return (
              <MotiView
                key={`step-${index}`}
                layout={layoutAnimation}
                animate={{
                  backgroundColor: isActive
                    ? "#111"
                    : isCompleted
                    ? Brand.primary
                    : "#ddd",
                }}
                style={styles.stepTab}
              >
                <Pressable style={styles.stepContent}>
                  <AnimatedIcon
                    name={isCompleted ? "Check" : step.icon}
                    size={14}
                    animate={{
                      color: isActive
                        ? "#fff"
                        : isCompleted
                        ? "#000"
                        : "#999",
                    }}
                  />
                  <LayoutAnimationConfig skipEntering>
                    {isActive && (
                      <Animated.Text
                        entering={entering}
                        exiting={exiting}
                        style={styles.stepLabel}
                      >
                        {step.label}
                      </Animated.Text>
                    )}
                  </LayoutAnimationConfig>
                </Pressable>
              </MotiView>
            );
          })}
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  backButton: {
    padding: 8,
    backgroundColor: "#333",
    borderRadius: 6,
    minWidth: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  backButtonDisabled: {
    backgroundColor: "#222",
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.7,
  },
  tabsWrapper: {
    flex: 1,
    alignItems: "flex-end",
    overflow: "hidden",
  },
  stepsContainer: {
    flexDirection: "row",
    gap: _spacing,
    flexShrink: 1,
  },
  stepTab: {
    borderRadius: 6,
    overflow: "hidden",
  },
  stepContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
    paddingHorizontal: 8,
    gap: _spacing,
  },
  stepLabel: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 10,
  },
});

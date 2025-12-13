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

// Step configuration with Lucide icons
const STEP_CONFIG: { icon: string; label: string }[] = [
  { icon: "Target", label: "GOAL" },
  { icon: "Award", label: "LEVEL" },
  { icon: "Calendar", label: "SCHEDULE" },
  { icon: "Dumbbell", label: "EQUIPMENT" },
  { icon: "Focus", label: "FOCUS" },
  { icon: "Scale", label: "STATS" },
  { icon: "ShieldCheck", label: "LIMITS" },
];

// Constants
const _spacing = 4;
const layoutAnimation = LinearTransition.springify().damping(15).stiffness(100);
const entering = FadeIn.springify().damping(15);
const exiting = FadeOut.springify().damping(15);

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
  onNext: () => void;
  nextDisabled?: boolean;
  nextLabel?: string;
}

export function OnboardingNav({
  currentStep,
  totalSteps,
  onBack,
  onNext,
  nextDisabled = false,
  nextLabel = "NEXT",
}: OnboardingNavProps) {
  const stepIndex = currentStep - 1; // Convert 1-based to 0-based
  const currentConfig = STEP_CONFIG[stepIndex] || STEP_CONFIG[0];

  return (
    <View style={styles.container}>
      {/* Back button (Home icon) */}
      <MotiView
        layout={layoutAnimation}
        animate={{
          backgroundColor: onBack ? "rgba(255,255,255,0.1)" : "transparent",
          opacity: onBack ? 1 : 0.3,
        }}
        style={styles.navButton}
      >
        <Pressable
          style={styles.navButtonPressable}
          onPress={onBack}
          disabled={!onBack}
        >
          <AnimatedIcon
            name="Home"
            size={20}
            animate={{
              color: onBack ? Brand.text : "rgba(255,255,255,0.3)",
            }}
          />
        </Pressable>
      </MotiView>

      {/* Step indicator tabs */}
      <Animated.View style={styles.stepsContainer} layout={layoutAnimation}>
        {STEP_CONFIG.slice(0, totalSteps).map((step, index) => {
          const isActive = index === stepIndex;
          const isPast = index < stepIndex;
          const isFuture = index > stepIndex;

          return (
            <MotiView
              key={`step-${index}`}
              layout={layoutAnimation}
              animate={{
                backgroundColor: isActive
                  ? Brand.primary
                  : isPast
                  ? "rgba(202, 255, 0, 0.2)"
                  : "rgba(255,255,255,0.08)",
                scale: isActive ? 1 : 0.9,
              }}
              style={styles.stepTab}
            >
              <View style={styles.stepContent}>
                <AnimatedIcon
                  name={step.icon}
                  size={16}
                  animate={{
                    color: isActive
                      ? "#000"
                      : isPast
                      ? Brand.primary
                      : "rgba(255,255,255,0.4)",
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
              </View>
            </MotiView>
          );
        })}
      </Animated.View>

      {/* Next button */}
      <MotiView
        layout={layoutAnimation}
        animate={{
          backgroundColor: nextDisabled
            ? "rgba(255,255,255,0.08)"
            : Brand.primary,
          opacity: nextDisabled ? 0.5 : 1,
        }}
        style={styles.navButton}
      >
        <Pressable
          style={styles.navButtonPressable}
          onPress={onNext}
          disabled={nextDisabled}
        >
          <AnimatedIcon
            name="ArrowRight"
            size={20}
            animate={{
              color: nextDisabled ? "rgba(255,255,255,0.3)" : "#000",
            }}
          />
        </Pressable>
      </MotiView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  navButton: {
    borderRadius: 12,
    overflow: "hidden",
  },
  navButtonPressable: {
    padding: Spacing.sm + 2,
    alignItems: "center",
    justifyContent: "center",
  },
  stepsContainer: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: _spacing,
  },
  stepTab: {
    borderRadius: 10,
    overflow: "hidden",
  },
  stepContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: _spacing * 2,
    paddingHorizontal: _spacing * 2.5,
    gap: _spacing,
  },
  stepLabel: {
    color: "#000",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },
});

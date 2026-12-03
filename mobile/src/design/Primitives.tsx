import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { colors, shape, spacing, typography } from './tokens';

interface InteractiveProps extends Omit<PressableProps, 'children' | 'style'> {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  hoverStyle?: StyleProp<ViewStyle>;
  pressedStyle?: StyleProp<ViewStyle>;
  focusStyle?: StyleProp<ViewStyle>;
}

/** Press/hover/focus treatment shared by desktop and native controls. */
export function Interactive({
  children,
  style,
  hoverStyle = styles.hover,
  pressedStyle = styles.pressed,
  focusStyle = styles.focus,
  disabled,
  onHoverIn,
  onHoverOut,
  onFocus,
  onBlur,
  ...props
}: InteractiveProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      {...props}
      disabled={disabled}
      onHoverIn={(event) => {
        setHovered(true);
        onHoverIn?.(event);
      }}
      onHoverOut={(event) => {
        setHovered(false);
        onHoverOut?.(event);
      }}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      style={({ pressed }) => [
        styles.interactive,
        style,
        hovered && !disabled && hoverStyle,
        focused && !disabled && focusStyle,
        pressed && !disabled && pressedStyle,
        disabled && styles.disabled,
      ]}
    >
      {children}
    </Pressable>
  );
}

interface SectionHeadingProps {
  title: string;
  description?: string;
  accessory?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
}

export function SectionHeading({
  title,
  description,
  accessory,
  style,
  titleStyle,
}: SectionHeadingProps) {
  return (
    <View style={[styles.headingRow, style]}>
      <View style={styles.headingCopy}>
        <Text style={[typography.titleMedium, styles.headingTitle, titleStyle]}>{title}</Text>
        {description ? <Text style={styles.headingDescription}>{description}</Text> : null}
      </View>
      {accessory}
    </View>
  );
}

interface PanelProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Panel({ children, style }: PanelProps) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  interactive: {
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transitionProperty: 'background-color, border-color, opacity, transform',
        transitionDuration: '150ms',
      } as ViewStyle,
      default: {},
    }),
  },
  hover: {
    backgroundColor: colors.surfaceHover,
    borderColor: colors.borderStrong,
  },
  focus: {
    borderColor: colors.primary,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.995 }],
  },
  disabled: {
    opacity: 0.45,
  },
  headingRow: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  headingCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  headingTitle: {
    color: colors.textPrimary,
  },
  headingDescription: {
    ...typography.bodySmall,
    color: colors.textMuted,
  },
  panel: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: shape.radius.card,
  },
});

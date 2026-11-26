/**
 * GridSubstrate — Visible 12-column construction grid as permanent substrate.
 * The Crouwel Grid Specimen's defining characteristic: the grid never hides.
 * Hairline grid lines (colors.gridLine) extend full height behind content.
 * All components snap to this grid.
 * 360dp width fit. 48x48dp touch targets.
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, useWindowDimensions, ViewStyle } from 'react-native';
import { tokens } from './tokens';

const { colors, grid, spacing, shape, typography } = tokens;

// ============================================
// GridSubstrate — Background grid lines
// ============================================

interface GridSubstrateProps {
  children: React.ReactNode;
  style?: ViewStyle;
  showVerticalLines?: boolean;
  showHorizontalLines?: boolean;
  horizontalSpacing?: number;
}

export const GridSubstrate: React.FC<GridSubstrateProps> = ({
  children,
  style,
  showVerticalLines = true,
  showHorizontalLines = false,
  horizontalSpacing = grid.rowGap,
}) => {
  const { width } = useWindowDimensions();
  const containerWidth = width - grid.margin * 2;
  const columnWidth = (containerWidth - grid.gutter * 11) / 12;

  const verticalLines = showVerticalLines
    ? Array.from({ length: 13 }, (_, i) => (
        <View
          key={i}
          style={[
            substrateStyles.verticalLine,
            { left: grid.margin + i * (columnWidth + grid.gutter) },
          ]}
        />
      ))
    : null;

  const { height } = Dimensions.get('window');
  const lineCount = Math.ceil(height / horizontalSpacing) + 2;
  const horizontalLines = showHorizontalLines
    ? Array.from({ length: lineCount }, (_, i) => (
        <View
          key={i}
          style={[
            substrateStyles.horizontalLine,
            { top: i * horizontalSpacing },
          ]}
        />
      ))
    : null;

  return (
    <View style={[substrateStyles.container, style]} pointerEvents="none">
      {verticalLines}
      {horizontalLines}
      <View style={substrateStyles.contentWrapper} pointerEvents="auto">
        {children}
      </View>
    </View>
  );
};

const substrateStyles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1,
  },
  verticalLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: StyleSheet.hairlineWidth,
    backgroundColor: colors.gridLine,
  },
  horizontalLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.gridLine,
  },
  contentWrapper: {
    flex: 1,
    paddingHorizontal: grid.margin,
  },
});

// ============================================
// GridColumn — Snaps to 12-column grid
// ============================================

interface GridColumnProps {
  children: React.ReactNode;
  span: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  offset?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
  style?: ViewStyle;
  alignSelf?: 'stretch' | 'flex-start' | 'center' | 'flex-end';
}

export const GridColumn: React.FC<GridColumnProps> = ({
  children,
  span,
  offset = 0,
  style,
  alignSelf = 'stretch',
}) => {
  const { width } = useWindowDimensions();
  const containerWidth = width - grid.margin * 2;
  const columnWidth = (containerWidth - grid.gutter * 11) / 12;
  const elementWidth = span * columnWidth + (span - 1) * grid.gutter;
  const elementOffset = offset * (columnWidth + grid.gutter);

  return (
    <View
      style={[
        columnStyles.column,
        { width: elementWidth, marginLeft: elementOffset, alignSelf },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const columnStyles = StyleSheet.create({
  column: {},
});

// ============================================
// GridRow — Horizontal row with gap
// ============================================

interface GridRowProps {
  children: React.ReactNode;
  style?: ViewStyle;
  gap?: number;
  wrap?: boolean;
}

export const GridRow: React.FC<GridRowProps> = ({
  children,
  style,
  gap = grid.gutter,
  wrap = false,
}) => {
  return (
    <View
      style={[
        rowStyles.row,
        { gap, flexWrap: wrap ? 'wrap' : 'nowrap' },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginBottom: grid.rowGap,
  },
});

// ============================================
// TrainingDayCell — 3-col span for Push/Legs/Pull
// 48x48dp touch target minimum enforced
// ============================================

interface TrainingDayCellProps {
  children?: React.ReactNode;
  label: string;
  dayNumber: number;
  isActive?: boolean;
  isCompleted?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}

export const TrainingDayCell: React.FC<TrainingDayCellProps> = ({
  children,
  label,
  dayNumber,
  isActive = false,
  isCompleted = false,
  onPress,
  style,
}) => {
  const textColor = isActive ? colors.textPrimary : colors.textInverse;
  const variantStyle = isCompleted
    ? trainingCellStyles.trainingCellCompleted
    : isActive
    ? trainingCellStyles.trainingCellActive
    : trainingCellStyles.trainingCellDefault;

  const cellStyle: ViewStyle = {
    ...trainingCellStyles.trainingCell,
    ...variantStyle,
    ...style,
  };

  return (
    <GridColumn span={3} style={cellStyle}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.85}
        style={trainingCellStyles.cellContent}
        accessibilityRole="button"
        accessibilityLabel={`${label} day ${dayNumber}${isActive ? ', today' : ''}${isCompleted ? ', completed' : ''}`}
      >
        <Text style={[typography.gridDayLabel, { color: textColor }]}>{label.toUpperCase()}</Text>
        <Text style={[typography.labelMedium, { color: textColor, marginTop: 2 }]}>Day {dayNumber}</Text>
        {children}
      </TouchableOpacity>
    </GridColumn>
  );
};

const trainingCellStyles = StyleSheet.create({
  trainingCell: {
    aspectRatio: 1,
    minHeight: 100,
    borderWidth: 1,
    borderRadius: shape.radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 48,
  },
  trainingCellCompleted: {
    backgroundColor: colors.primaryCompleted,
    borderColor: colors.primaryCompleted,
  },
  trainingCellActive: {
    backgroundColor: colors.primaryTint,
    borderColor: colors.primary,
  },
  trainingCellDefault: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  cellContent: {
    alignItems: 'center',
    padding: spacing.sm,
    minWidth: 48,
    minHeight: 48,
    justifyContent: 'center',
  },
});

// ============================================
// RestDayCell — 1-col span for rest days
// 48x48dp touch target minimum enforced
// ============================================

interface RestDayCellProps {
  children?: React.ReactNode;
  dayNumber: number;
  isActive?: boolean;
  hasLoggedActivity?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}

export const RestDayCell: React.FC<RestDayCellProps> = ({
  children,
  dayNumber,
  isActive = false,
  hasLoggedActivity = false,
  onPress,
  style,
}) => {
  const dotBaseStyle = hasLoggedActivity
    ? restCellStyles.restDotLogged
    : restCellStyles.restDotDefault;
  const dotActiveStyle = isActive ? restCellStyles.restDotActive : {};

  const cellStyle: ViewStyle = {
    ...restCellStyles.restCell,
    ...style,
  };
  const dotStyle: ViewStyle = {
    ...restCellStyles.restDot,
    ...dotBaseStyle,
    ...dotActiveStyle,
  };

  return (
    <GridColumn span={1} style={cellStyle}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.85}
        style={restCellStyles.restCellContent}
        accessibilityRole="button"
        accessibilityLabel={`Rest day ${dayNumber}${isActive ? ', today' : ''}${hasLoggedActivity ? ', activity logged' : ''}`}
      >
        <View style={dotStyle} />
        <Text style={[typography.gridDayLabel, { color: colors.textSecondary }]}>R</Text>
        <Text style={[typography.labelSmall, { color: colors.textSecondary, marginTop: 1 }]}>Day {dayNumber}</Text>
        {children}
      </TouchableOpacity>
    </GridColumn>
  );
};

const restCellStyles = StyleSheet.create({
  restCell: {
    aspectRatio: 1,
    minHeight: 100,
    borderWidth: 1,
    borderColor: colors.gridLine,
    borderRadius: shape.radius.md,
    backgroundColor: colors.ground,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 48,
  },
  restCellContent: {
    alignItems: 'center',
    padding: spacing.xs,
    minWidth: 48,
    minHeight: 48,
    justifyContent: 'center',
  },
  restDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 4,
  },
  restDotLogged: {
    backgroundColor: colors.accent,
    borderColor: 'transparent',
    borderWidth: 0,
  },
  restDotDefault: {
    backgroundColor: colors.restDay,
    borderColor: 'transparent',
    borderWidth: 0,
  },
  restDotActive: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
});

// ============================================
// ScheduleGridRow — 7-day schedule as grid row
// ============================================

interface ScheduleGridRowProps {
  schedule: Array<{
    label: string;
    focus: string;
    isRestDay: boolean;
    dayNumber: number;
    isActive?: boolean;
    isCompleted?: boolean;
    hasLoggedActivity?: boolean;
  }>;
  onDayPress?: (index: number) => void;
  style?: ViewStyle;
}

export const ScheduleGridRow: React.FC<ScheduleGridRowProps> = ({
  schedule,
  onDayPress,
  style,
}) => {
  return (
    <View style={[scheduleRowStyles.scheduleRow, style]}>
      {schedule.map((day, index) =>
        day.isRestDay ? (
          <RestDayCell
            key={index}
            dayNumber={day.dayNumber}
            isActive={day.isActive}
            hasLoggedActivity={day.hasLoggedActivity}
            onPress={() => onDayPress?.(index)}
          />
        ) : (
          <TrainingDayCell
            key={index}
            label={day.focus}
            dayNumber={day.dayNumber}
            isActive={day.isActive}
            isCompleted={day.isCompleted}
            onPress={() => onDayPress?.(index)}
          />
        )
      )}
    </View>
  );
};

const scheduleRowStyles = StyleSheet.create({
  scheduleRow: {
    flexDirection: 'row',
    gap: grid.gutter,
  },
});
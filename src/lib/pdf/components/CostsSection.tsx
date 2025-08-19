import React from "react";
import { Text, View } from "@react-pdf/renderer";
import { pdfStyles } from "../styles";
import type { CostItemData } from "../types";

interface CostsSectionProps {
  title: string;
  costs: CostItemData[];
  withSpacing?: boolean;
}

export const CostsSection: React.FC<CostsSectionProps> = ({
  title,
  costs,
  withSpacing = false,
}) => (
  <View
    style={
      withSpacing ? pdfStyles.costsSectionWithSpacing : pdfStyles.costsSection
    }
  >
    <Text style={pdfStyles.costsTitle}>{title}</Text>
    <View style={pdfStyles.costsGrid}>
      {costs.map((cost, idx) => (
        <View key={idx} style={pdfStyles.costItem}>
          <Text style={pdfStyles.costLabel}>{cost.label}</Text>
          <Text style={pdfStyles.costValue}>{cost.value}</Text>
        </View>
      ))}
    </View>
  </View>
);

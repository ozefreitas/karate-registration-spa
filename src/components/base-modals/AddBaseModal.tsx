import { Button, type ButtonProps } from "@mui/material";
import * as React from "react";
import SearchBaseComponent from "./SearchBaseComponent";
import { useTranslation } from "react-i18next";

export default function AddBaseModal(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: () => void;
    title: string;
    subheader?: string;
    children: (searchQuery: string) => React.ReactNode;
    actions?: (searchQuery: string) => React.ReactNode;
    onSubmit: () => void;
    onSearchChange?: () => void;
    searchPlaceholder?: string;
    submitLabel?: string;
    disableSubmit?: boolean;
    showSubmit?: boolean;
    showSearch?: boolean;
    submitColor?: ButtonProps["color"];
    size?: "xs" | "sm" | "md" | "lg" | "xl";
  }>,
) {
  const { t } = useTranslation();

  return (
    <SearchBaseComponent
      isModalOpen={props.isModalOpen}
      handleModalClose={props.handleModalClose}
      title={props.title}
      subheader={props.subheader}
      size={props.size}
      searchPlaceholder={props.searchPlaceholder}
      onSearchChange={props.onSearchChange}
      showSearch={props.showSearch}
      actions={props.actions}
      headerAction={
        props.showSubmit === false ? undefined : (
          <Button
            autoFocus
            color={props.submitColor ?? "success"}
            variant="contained"
            onClick={props.onSubmit}
            disabled={props.disableSubmit}
          >
            {props.submitLabel ?? t("common.add")}
          </Button>
        )
      }
    >
      {props.children}
    </SearchBaseComponent>
  );
}

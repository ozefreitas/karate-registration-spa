import { ReactNode } from "react";
import { IconButtonProps } from "@mui/material";
import { Delete, Edit, Visibility } from "@mui/icons-material";
import { useTranslation } from "react-i18next";

export interface RowAction<Row> {
  key: string;
  label: string;
  icon: ReactNode;
  color: IconButtonProps["color"];
  onClick: (row: Row) => void;
  disabled?: (row: Row) => boolean;
}

type Options<Row> = Pick<RowAction<Row>, "disabled">;

/** The usual row actions, so they look the same in every table. */
export function useTableActions<Row>() {
  const { t } = useTranslation();

  return {
    view: (
      onClick: (row: Row) => void,
      options?: Options<Row>,
    ): RowAction<Row> => ({
      key: "view",
      label: t("table.view"),
      icon: <Visibility fontSize="small" />,
      color: "primary",
      onClick,
      ...options,
    }),
    edit: (
      onClick: (row: Row) => void,
      options?: Options<Row>,
    ): RowAction<Row> => ({
      key: "edit",
      label: t("table.edit"),
      icon: <Edit fontSize="small" />,
      color: "warning",
      onClick,
      ...options,
    }),
    remove: (
      onClick: (row: Row) => void,
      options?: Options<Row>,
    ): RowAction<Row> => ({
      key: "remove",
      label: t("table.remove"),
      icon: <Delete fontSize="small" />,
      color: "error",
      onClick,
      ...options,
    }),
  };
}

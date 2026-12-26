import { Tune } from "@mui/icons-material";
import FilterDrawer from "../../filter_drawers/FilterDrawer";
import MemberFilteringContent from "./MemberFilteringContent";
import { useTranslation } from "react-i18next";

export default function MemberFiltering(
  props: Readonly<{
    isLoading: boolean;
    control: any;
    reset: any;
    resetField: any;
    changedCount: number;
    setValue: any;
    setPage: any;
    setSelectedUsers: any;
  }>,
) {
  const { t } = useTranslation();
  return (
    <FilterDrawer
      label={t("members.filters.filter")}
      changedCount={props.changedCount}
      isLoading={props.isLoading}
      icon={<Tune />}
    >
      <MemberFilteringContent
        control={props.control}
        reset={props.reset}
        resetField={props.resetField}
        changedCount={props.changedCount}
        setValue={props.setValue}
        setPage={props.setPage}
        setSelectedUsers={props.setSelectedUsers}
      />
    </FilterDrawer>
  );
}

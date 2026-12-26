import FilterDrawer from "../../filter_drawers/FilterDrawer";
import MemberOrderingContent from "./MemberOrderingContent";
import { useTranslation } from "react-i18next";

export default function MemberOrdering(
  props: Readonly<{
    isLoading: boolean;
    control: any;
    errors: any;
    reset: any;
    changedCount: number;
    orderFields: any;
    setOrderFields: any;
  }>,
) {
  const { t } = useTranslation();
  return (
    <FilterDrawer
      label={t("members.filters.ordering")}
      changedCount={props.changedCount}
      isLoading={props.isLoading}
    >
      <MemberOrderingContent
        control={props.control}
        reset={props.reset}
        changedCount={props.changedCount}
        orderFields={props.orderFields}
        setOrderFields={props.setOrderFields}
      />
    </FilterDrawer>
  );
}

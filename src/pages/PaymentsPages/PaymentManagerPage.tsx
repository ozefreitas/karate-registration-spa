import { useAuth } from "../../access/GlobalAuthProvider";
import {
  AccountBalanceWalletOutlined,
  CalendarMonthOutlined,
} from "@mui/icons-material";
import PageInfoCard from "../../components/info-cards/PageInfoCard";
import AdminPaymentManagerPage from "./AdminPaymentManagerPage";
import MemberPaymemtManagerPage from "./MemberPaymemtManagerPage";
import { useTranslation } from "react-i18next";

export default function PaymentManagerPage() {
  const { t } = useTranslation();
  const { userRole } = useAuth();
  const isAdminManager = userRole === "main_admin";

  return (
    <>
      <PageInfoCard
        title={t("paymentManager.title")}
        icon={<AccountBalanceWalletOutlined />}
        chipLabel={t(
          isAdminManager
            ? "paymentManager.annualMode"
            : "paymentManager.monthlyMode",
        )}
        chipIcon={<CalendarMonthOutlined />}
        chipColor="error"
        description={
          isAdminManager
            ? t("paymentManager.annualDescription")
            : t("paymentManager.monthlyDescription")
        }
      />
      {isAdminManager ? (
        <AdminPaymentManagerPage userRole={userRole} />
      ) : (
        <MemberPaymemtManagerPage userRole={userRole} />
      )}
    </>
  );
}

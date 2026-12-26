import {
  Avatar,
  Button,
  CircularProgress,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { Clear, Edit, Update } from "@mui/icons-material";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../access/GlobalAuthProvider";
import { RoleOptions, TierOptions } from "../../config";
import PageInfoCard from "../../components/info-cards/PageInfoCard";
import FormCard from "../../dashboard/FormCard";
import stringAvatar from "../../dashboard/utils/avatarColor";
import { adminHooks } from "../../hooks";
import type { UserDetail } from "../../openapi";
import { useTranslation } from "react-i18next";

type ChildAccountFormData = {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  email_contact: string;
  contact: string;
  cellphone_number: string;
  address: string;
  role: string;
  tier: string;
  bio: string;
};

type ChildAccountTextField = Exclude<
  keyof ChildAccountFormData,
  "role" | "tier" | "bio"
>;

const textFields: {
  name: ChildAccountTextField;
  labelKey: string;
  type?: "text" | "email" | "number";
}[] = [
  { name: "username", labelKey: "accountDetails.fields.username" },
  { name: "email", labelKey: "accountDetails.fields.email", type: "email" },
  { name: "first_name", labelKey: "accountDetails.fields.first_name" },
  { name: "last_name", labelKey: "accountDetails.fields.last_name" },
  {
    name: "email_contact",
    labelKey: "accountDetails.fields.email_contact",
    type: "email",
  },
  {
    name: "contact",
    labelKey: "accountDetails.fields.contact",
    type: "number",
  },
  {
    name: "cellphone_number",
    labelKey: "accountDetails.fields.cellphone_number",
    type: "number",
  },
  { name: "address", labelKey: "accountDetails.fields.address" },
];

const getFormData = (account: UserDetail): ChildAccountFormData => ({
  username: account.username,
  email: account.email,
  first_name: account.first_name ?? "",
  last_name: account.last_name ?? "",
  email_contact: account.email_contact ?? "",
  contact: account.contact?.toString() ?? "",
  cellphone_number: account.cellphone_number?.toString() ?? "",
  address: account.address ?? "",
  role: account.role,
  tier: account.tier,
  bio: account.bio ?? "",
});

export default function ProfileDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const { user } = useAuth();
  const {
    data: account,
    isLoading,
    isError,
    refetch,
  } = adminHooks.useFetchChildAccountData(id);
  const updateAccount = adminHooks.useUpdateChildAccountData();
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState<ChildAccountFormData | null>(null);
  const isMainAdmin = user?.role === "main_admin";
  const currentFormData = account ? (formData ?? getFormData(account)) : null;

  const handleFieldChange = (
    field: keyof ChildAccountFormData,
    value: string,
  ) => {
    setFormData((current) =>
      current ? { ...current, [field]: value } : current,
    );
  };

  const handleEdit = () => {
    if (!account || !isMainAdmin) return;
    setFormData(getFormData(account));
    setIsEditMode(true);
  };

  const handleCancel = () => {
    setFormData(null);
    setIsEditMode(false);
  };

  const handleSave = () => {
    if (!account || !currentFormData || !isMainAdmin) return;
    updateAccount.mutate(
      { id: account.id, data: currentFormData },
      {
        onSuccess: () => {
          setFormData(null);
          setIsEditMode(false);
        },
      },
    );
  };

  const roleLabel = account
    ? t(`accountDetails.roles.${account.role}`, {
        defaultValue:
          RoleOptions.find((option) => option.value === account.role)?.label ??
          account.role,
      })
    : "";
  const tierLabel = account
    ? t(`accountDetails.plans.${account.tier}`, {
        defaultValue:
          TierOptions.find((option) => option.value === account.tier)?.label ??
          account.tier,
      })
    : "";

  return (
    <Grid>
      <PageInfoCard
        description={t("accountDetails.description")}
        title={account?.username ?? t("accountDetails.title")}
      />
      <Grid container spacing={2} mx={{ xs: 1, sm: 2, md: 4 }}>
        {isLoading ? (
          <Grid container size={12} justifyContent="center" py={4}>
            <CircularProgress />
          </Grid>
        ) : isError || !account || !currentFormData ? (
          <Grid
            container
            size={12}
            alignItems="center"
            justifyContent="space-between"
            p={2}
          >
            <Typography color="error">
              {t("accountDetails.loadError")}
            </Typography>
            <Button onClick={() => refetch()}>{t("accountDetails.retry")}</Button>
          </Grid>
        ) : (
          <>
            <FormCard title={t("accountDetails.information")}>
              <Grid
                container
                size={12}
                spacing={3}
                alignItems="center"
                p={{ xs: 1, sm: 2 }}
              >
                <Grid
                  container
                  size={{ xs: 12, md: 3 }}
                  justifyContent="center"
                >
                  <Avatar
                    src={account.profile_image || undefined}
                    {...stringAvatar(account.username, 140)}
                  />
                </Grid>
                <Grid container size={{ xs: 12, md: 9 }} spacing={2}>
                  {isMainAdmin && (
                    <Grid
                      container
                      size={12}
                      justifyContent="flex-end"
                      spacing={1}
                    >
                      {isEditMode ? (
                        <>
                          <Button
                            size="small"
                            variant="contained"
                            color="success"
                            startIcon={<Update />}
                            onClick={handleSave}
                            disabled={updateAccount.isPending}
                          >
                            {t("accountDetails.update")}
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            color="inherit"
                            startIcon={<Clear />}
                            onClick={handleCancel}
                            disabled={updateAccount.isPending}
                          >
                            {t("accountDetails.cancel")}
                          </Button>
                        </>
                      ) : (
                        <Button
                          size="small"
                          variant="contained"
                          color="warning"
                          startIcon={<Edit />}
                          onClick={handleEdit}
                        >
                          {t("accountDetails.edit")}
                        </Button>
                      )}
                    </Grid>
                  )}
                  {textFields.map(({ name, labelKey, type }) => (
                    <Grid key={name} size={{ xs: 12, sm: 6 }}>
                      <TextField
                        label={t(labelKey)}
                        type={type ?? "text"}
                        value={currentFormData[name]}
                        onChange={(event) =>
                          handleFieldChange(name, event.target.value)
                        }
                        fullWidth
                        slotProps={{
                          input: {
                            readOnly: !isEditMode || updateAccount.isPending,
                          },
                        }}
                      />
                    </Grid>
                  ))}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    {isEditMode ? (
                      <TextField
                        select
                        label={t("accountDetails.fields.role")}
                        value={currentFormData.role}
                        onChange={(event) =>
                          handleFieldChange("role", event.target.value)
                        }
                        fullWidth
                        disabled={updateAccount.isPending}
                      >
                        {RoleOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {t(`accountDetails.roles.${option.value}`, {
                              defaultValue: option.label,
                            })}
                          </MenuItem>
                        ))}
                      </TextField>
                    ) : (
                      <TextField
                        label={t("accountDetails.fields.role")}
                        value={roleLabel}
                        fullWidth
                        slotProps={{ input: { readOnly: true } }}
                      />
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    {isEditMode ? (
                      <TextField
                        select
                        label={t("accountDetails.fields.tier")}
                        value={currentFormData.tier}
                        onChange={(event) =>
                          handleFieldChange("tier", event.target.value)
                        }
                        fullWidth
                        disabled={updateAccount.isPending}
                      >
                        {TierOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {t(`accountDetails.plans.${option.value}`, {
                              defaultValue: option.label,
                            })}
                          </MenuItem>
                        ))}
                      </TextField>
                    ) : (
                      <TextField
                        label={t("accountDetails.fields.tier")}
                        value={tierLabel}
                        fullWidth
                        slotProps={{ input: { readOnly: true } }}
                      />
                    )}
                  </Grid>
                </Grid>
              </Grid>
            </FormCard>
            <FormCard title={t("accountDetails.fields.bio")}>
              <Grid size={12} p={1}>
                <TextField
                  label={t("accountDetails.fields.bio")}
                  value={currentFormData.bio}
                  onChange={(event) =>
                    handleFieldChange("bio", event.target.value)
                  }
                  fullWidth
                  multiline
                  minRows={4}
                  slotProps={{
                    input: {
                      readOnly: !isEditMode || updateAccount.isPending,
                    },
                  }}
                />
              </Grid>
            </FormCard>
          </>
        )}
      </Grid>
    </Grid>
  );
}

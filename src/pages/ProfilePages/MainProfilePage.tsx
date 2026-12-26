import {
  Cancel,
  Check,
  Clear,
  PhotoCamera,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import PageInfoCard from "../../components/info-cards/PageInfoCard";
import FormCard from "../../dashboard/FormCard";
import {
  Avatar,
  Button,
  Chip,
  Grid,
  IconButton,
  InputAdornment,
  TextField,
  Tooltip,
} from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { useEffect, useRef, useState } from "react";
import stringAvatar from "../../dashboard/utils/avatarColor";
import { useNavigate } from "react-router-dom";
import { authHooks, profileHooks } from "../../hooks";
import { useTranslation } from "react-i18next";

type ProfileFormData = {
  first_name: string;
  last_name: string;
  email_contact: string;
  contact: string;
  cellphone_number: string;
  username: string;
  location: string;
  old_password: string;
  new_password: string;
  new_password2: string;
  bio: string;
};

const MainProfilePage = (props: { user: any }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [showOldPassword, setShowOldPassword] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showPassword2, setShowPassword2] = useState<boolean>(false);

  const handleClickShowOldPassword = () => {
    setShowOldPassword((prev) => !prev);
  };

  const handleClickShowPassword = () => {
    setShowPassword((prev) => !prev);
  };

  const handleClickShowPassword2 = () => {
    setShowPassword2((prev) => !prev);
  };
  const [isHovered, setIsHovered] = useState(false);
  const [selectedFile, setSelectedFile] = useState<any>(undefined);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const {
    control,
    watch,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors },
  } = useForm<ProfileFormData>({
    defaultValues: {
      first_name: "",
      last_name: "",
      email_contact: "",
      contact: "",
      cellphone_number: "",
      username: "",
      location: "",
      old_password: "",
      new_password: "",
      new_password2: "",
      bio: "",
    },
  });

  const updatePassword = authHooks.useCreateNewPasswordRequest();
  const updateProfile = profileHooks.useUpdateProfile();

  useEffect(() => {
    reset({
      first_name: props.user?.first_name ?? "",
      last_name: props.user?.last_name ?? "",
      email_contact: props.user?.email_contact ?? "",
      contact: props.user?.contact?.toString() ?? "",
      cellphone_number: props.user?.cellphone_number?.toString() ?? "",
      username: props.user?.username ?? "",
      location: props.user?.address ?? "",
      old_password: "",
      new_password: "",
      new_password2: "",
      bio: props.user?.bio ?? "",
    });
  }, [props.user, reset]);

  const avatarData = stringAvatar(props.user?.username, 174, "any");

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
  };

  const onSubmit = (data: ProfileFormData) => {
    const formData = new FormData();
    formData.append("first_name", data.first_name);
    formData.append("last_name", data.last_name);
    formData.append("email_contact", data.email_contact);
    formData.append("contact", data.contact);
    formData.append("cellphone_number", data.cellphone_number);
    formData.append("address", data.location);
    formData.append("bio", data.bio);
    if (selectedFile) {
      formData.append("profile_image", selectedFile);
    }
    updateProfile.mutate(formData, {
      onSuccess: () => setSelectedFile(undefined),
    });
  };

  const onPasswordSubmit = (data: {
    old_password: string;
    new_password: string;
    new_password2: string;
  }) => {
    if (watch("old_password") === "") {
      setError("old_password", { message: t("accountProfile.requiredField") });
      return;
    }
    if (watch("new_password") === "") {
      setError("new_password", { message: t("accountProfile.requiredField") });
      return;
    }
    if (watch("new_password2") === "") {
      setError("new_password2", { message: t("accountProfile.requiredField") });
      return;
    }
    updatePassword.mutate(
      { data: data },
      {
        onSuccess: () => {
          setValue("old_password", "");
          setValue("new_password", "");
          setValue("new_password2", "");
        },
      },
    );
  };

  const previewUrl = selectedFile ? URL.createObjectURL(selectedFile) : null;
  return (
    <Grid>
      <PageInfoCard
        description={t("accountProfile.description")}
        title={t("accountProfile.title")}
      ></PageInfoCard>
      <Grid
        container
        mr={{ xs: 1, sm: 2, md: 4 }}
        mb={2}
        justifyContent={"flex-end"}
      >
        <Button
          size="large"
          variant="contained"
          color="info"
          onClick={() => navigate("list_notifications/")}
        >
          {t("accountProfile.notifications")}
        </Button>
      </Grid>
      <Grid container spacing={2} mx={{ xs: 1, sm: 2, md: 4 }}>
        <FormCard
          title={t("accountProfile.clubInformation")}
          subheader={t("accountProfile.clubInformationHelp")}
          actions={true}
          handleSubmit={handleSubmit(onSubmit)}
        >
          <Grid
            p={2}
            size={{ xs: 12, lg: 2 }}
            height={"100%"}
            container
            spacing={2}
            justifyContent={"center"}
          >
            <Tooltip
              placement="top"
              disableHoverListener={props.user?.role === "main_admin"}
              title={
                props.user?.profile_image || previewUrl
                  ? t("accountProfile.changePhoto")
                  : t("accountProfile.addPhoto")
              }
            >
              <Avatar
                src={previewUrl || props.user?.profile_image || undefined}
                {...avatarData}
                onMouseEnter={() => {
                  if (props.user.role !== "main_admin") {
                    setIsHovered(true);
                  }
                }}
                onMouseLeave={() => {
                  if (props.user.role !== "main_admin") {
                    setIsHovered(false);
                  }
                }}
                onClick={() => {
                  if (props.user.role !== "main_admin") {
                    handleAvatarClick();
                  }
                }}
              >
                {isHovered ? (
                  <PhotoCamera sx={{ color: "white" }} />
                ) : (
                  !previewUrl &&
                  !props.user?.profile_image &&
                  avatarData.children
                )}
              </Avatar>
            </Tooltip>
            {previewUrl !== null && props.user.role !== "main_admin" ? (
              <Grid
                container
                justifyContent={"center"}
                alignItems={"center"}
                spacing={1}
              >
                <Chip
                  color="success"
                  onClick={() => {
                    handleSubmit(onSubmit)();
                  }}
                  clickable
                  icon={<Check />}
                  label={t("accountProfile.confirm")}
                ></Chip>
                <Chip
                  color="error"
                  onClick={() => {
                    setSelectedFile(undefined);
                  }}
                  clickable
                  icon={<Cancel />}
                  label={t("accountProfile.cancel")}
                ></Chip>
              </Grid>
            ) : null}
          </Grid>
          <Grid
            p={1}
            mt={{ xs: 2, lg: 0 }}
            size={{ xs: 12, lg: 10 }}
            container
            spacing={3}
          >
            <Grid size={12}>
              <Controller
                name="username"
                disabled
                control={control}
                render={({ field }) => (
                  <TextField
                    disabled
                    color="warning"
                    variant={"outlined"}
                    label={t("accountProfile.username")}
                    fullWidth
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    error={!!errors.username}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="first_name"
                control={control}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    variant={"outlined"}
                    label={t("accountProfile.firstName")}
                    fullWidth
                    required
                    {...field}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              disabled={watch("first_name") === ""}
                              onClick={() => setValue("first_name", "")}
                              edge="end"
                              aria-label={t("accountProfile.clearField", {
                                field: t("accountProfile.firstName"),
                              })}
                            >
                              <Clear
                                color={
                                  watch("first_name") === ""
                                    ? "disabled"
                                    : "error"
                                }
                              ></Clear>
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    error={!!errors.first_name}
                    helperText={errors.first_name?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="last_name"
                control={control}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    variant={"outlined"}
                    label={t("accountProfile.lastName")}
                    fullWidth
                    required
                    {...field}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              disabled={watch("last_name") === ""}
                              onClick={() => setValue("last_name", "")}
                              edge="end"
                              aria-label={t("accountProfile.clearField", {
                                field: t("accountProfile.lastName"),
                              })}
                            >
                              <Clear
                                color={
                                  watch("last_name") === ""
                                    ? "disabled"
                                    : "error"
                                }
                              ></Clear>
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    error={!!errors.last_name}
                    helperText={errors.last_name?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="email_contact"
                control={control}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    variant={"outlined"}
                    label={t("accountProfile.emailContact")}
                    fullWidth
                    {...field}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              disabled={watch("email_contact") === ""}
                              onClick={() => setValue("email_contact", "")}
                              edge="end"
                              aria-label={t("accountProfile.clearField", {
                                field: t("accountProfile.emailContact"),
                              })}
                            >
                              <Clear
                                color={
                                  watch("email_contact") === ""
                                    ? "disabled"
                                    : "error"
                                }
                              ></Clear>
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    error={!!errors.email_contact}
                    helperText={errors.email_contact?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="contact"
                control={control}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    variant={"outlined"}
                    type="number"
                    label={t("accountProfile.phoneContact")}
                    fullWidth
                    {...field}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              disabled={watch("contact") === ""}
                              onClick={() => setValue("contact", "")}
                              edge="end"
                              aria-label={t("accountProfile.clearField", {
                                field: t("accountProfile.phoneContact"),
                              })}
                            >
                              <Clear
                                color={
                                  watch("contact") === "" ? "disabled" : "error"
                                }
                              ></Clear>
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    error={!!errors.contact}
                    helperText={errors.contact?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="cellphone_number"
                control={control}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    variant={"outlined"}
                    type="number"
                    label={t("accountProfile.personalContact")}
                    fullWidth
                    {...field}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              disabled={watch("cellphone_number") === ""}
                              onClick={() => setValue("cellphone_number", "")}
                              edge="end"
                              aria-label={t("accountProfile.clearField", {
                                field: t("accountProfile.personalContact"),
                              })}
                            >
                              <Clear
                                color={
                                  watch("cellphone_number") === ""
                                    ? "disabled"
                                    : "error"
                                }
                              ></Clear>
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    error={!!errors.cellphone_number}
                    helperText={errors.cellphone_number?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="location"
                control={control}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    variant={"outlined"}
                    label={t("accountProfile.address")}
                    fullWidth
                    required
                    {...field}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              disabled={watch("location") === ""}
                              onClick={() => setValue("location", "")}
                              edge="end"
                              aria-label={t("accountProfile.clearField", {
                                field: t("accountProfile.address"),
                              })}
                            >
                              <Clear
                                color={
                                  watch("location") === ""
                                    ? "disabled"
                                    : "error"
                                }
                              ></Clear>
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    error={!!errors.location}
                    helperText={errors.location?.message}
                  />
                )}
              />
            </Grid>
          </Grid>
        </FormCard>
        <FormCard
          title={t("accountProfile.bio")}
          subheader={t("accountProfile.bioHelp")}
          actions
          handleSubmit={handleSubmit(onSubmit)}
        >
          <Grid size={12} m={1}>
            <Controller
              name="bio"
              control={control}
              render={({ field }) => (
                <TextField
                  color="warning"
                  variant={"outlined"}
                  label={t("accountProfile.bio")}
                  placeholder={t("accountProfile.bioPlaceholder")}
                  fullWidth
                  multiline
                  minRows={4}
                  maxRows={8}
                  {...field}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            disabled={watch("bio") === ""}
                            onClick={() => setValue("bio", "")}
                            edge="end"
                            aria-label={t("accountProfile.clearField", {
                              field: t("accountProfile.bio"),
                            })}
                          >
                            <Clear
                              color={watch("bio") === "" ? "disabled" : "error"}
                            ></Clear>
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                  onChange={(e) => {
                    field.onChange(e);
                  }}
                  error={!!errors.bio}
                  helperText={errors.bio?.message}
                />
              )}
            />
          </Grid>
        </FormCard>
        <FormCard
          title={t("accountProfile.authentication")}
          subheader={t("accountProfile.authenticationHelp")}
          actions
          handleSubmit={handleSubmit(onPasswordSubmit)}
        >
          <Grid container spacing={3} m={1} size={12}>
            <Grid size={12}>
              <Controller
                name="old_password"
                control={control}
                render={({ field }) => (
                  <TextField
                    label={t("accountProfile.currentPassword")}
                    color="warning"
                    required
                    variant={"outlined"}
                    type={showOldPassword ? "text" : "password"}
                    fullWidth
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={handleClickShowOldPassword}
                              edge="end"
                              aria-label={t(
                                "accountProfile.togglePasswordVisibility",
                              )}
                            >
                              {showPassword ? (
                                <VisibilityOff />
                              ) : (
                                <Visibility />
                              )}
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    error={!!errors.old_password}
                    helperText={errors.old_password?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={6}>
              <Controller
                name="new_password"
                control={control}
                render={({ field }) => (
                  <TextField
                    label={t("accountProfile.newPassword")}
                    color="warning"
                    required
                    variant={"outlined"}
                    type={showPassword ? "text" : "password"}
                    fullWidth
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={handleClickShowPassword}
                              edge="end"
                              aria-label={t(
                                "accountProfile.togglePasswordVisibility",
                              )}
                            >
                              {showPassword ? (
                                <VisibilityOff />
                              ) : (
                                <Visibility />
                              )}
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    error={!!errors.new_password}
                    helperText={errors.new_password?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={6}>
              <Controller
                name="new_password2"
                control={control}
                render={({ field }) => (
                  <TextField
                    label={t("accountProfile.confirmPassword")}
                    color="warning"
                    required
                    variant={"outlined"}
                    type={showPassword2 ? "text" : "password"}
                    fullWidth
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={handleClickShowPassword2}
                              edge="end"
                              aria-label={t(
                                "accountProfile.togglePasswordVisibility",
                              )}
                            >
                              {showPassword2 ? (
                                <VisibilityOff />
                              ) : (
                                <Visibility />
                              )}
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    error={!!errors.new_password2}
                    helperText={errors.new_password2?.message}
                  />
                )}
              />
            </Grid>
          </Grid>
        </FormCard>
      </Grid>
      {/* hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleFileChange}
      />
    </Grid>
  );
};

export default MainProfilePage;

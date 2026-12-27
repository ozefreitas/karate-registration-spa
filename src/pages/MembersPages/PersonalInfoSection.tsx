import { Grid, Button, Tooltip } from "@mui/material";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import DeleteMemberModal from "../../components/Modals/DeleteMemberModal";
import {
  Delete,
  Edit,
  Update,
  Clear,
  ContentCopy,
  Person,
  InfoOutlined,
  VerifiedUser,
  HourglassBottom,
} from "@mui/icons-material";
import { membersHooks } from "../../hooks";
import { useAuth } from "../../access/GlobalAuthProvider";
import { useSearchParams } from "react-router-dom";
import WeightConfirmModal from "../../components/Modals/WeightConfirmModal";
import { isFloat } from "../../utils/utils";
import { useSnackbar } from "notistack";
import DuplicateMemberModal from "../../components/Modals/DuplicateMemberModal";
import RequestModal from "../../components/Modals/RequestModal";
import {
  FieldBox,
  FieldRow,
  SectionBlock,
} from "../../components/Members/MemberInfoSection";
import { RequestTypeEnum } from "../../openapi";
import { useTranslation } from "react-i18next";

type FormValue = string | number | boolean | null | undefined;

type PersonalInfoFormValues = {
  firstName: FormValue;
  lastName: FormValue;
  age: FormValue;
  graduation: FormValue;
  id_number: FormValue;
  gender: FormValue;
  club: FormValue;
  taxNumber: FormValue;
  postCode: FormValue;
  registrationDate: FormValue;
  cardNumber: FormValue;
  address: FormValue;
  competitor: boolean | undefined;
  birthDate: FormValue;
  quotesLegible: FormValue;
  weight: FormValue;
  observations: FormValue;
  conditions: FormValue;
};

const getFormDefaults = (memberData: any): PersonalInfoFormValues => ({
  firstName: memberData?.first_name,
  lastName: memberData?.last_name,
  age: memberData?.age,
  graduation: memberData?.graduation,
  id_number: memberData?.id_number === null ? "N/A" : memberData?.id_number,
  gender: memberData?.gender,
  club: memberData?.club,
  taxNumber:
    memberData?.taxpayer_number === null ? "N/A" : memberData?.taxpayer_number,
  postCode: memberData?.post_code,
  registrationDate: memberData?.registration_date,
  cardNumber:
    memberData?.national_card_number === null
      ? "N/A"
      : memberData?.national_card_number,
  address:
    memberData?.address === null || memberData?.address === ""
      ? "N/A"
      : memberData?.address,
  competitor: memberData?.member_types?.some(
    (memberType: { member_type: string }) =>
      memberType.member_type === "athlete",
  ),
  birthDate: memberData?.birth_date,
  quotesLegible: memberData?.quotes_legible,
  weight: memberData?.weight === null ? "N/A" : memberData?.weight,
  observations:
    memberData?.observations === null || memberData?.observations === ""
      ? "N/A"
      : memberData?.observations,
  conditions:
    memberData?.conditions === null || memberData?.conditions === ""
      ? "N/A"
      : memberData?.conditions,
});

const getChangedValue = (value: FormValue, previousValue: unknown) =>
  value === previousValue ? null : value;

const getOptionalChangedValue = (value: FormValue, previousValue: unknown) =>
  value === "N/A" || value === "" || value === previousValue ? null : value;

const getMemberTypeChange = (
  competitor: boolean | undefined,
  memberTypes: { member_type: string }[] | null | undefined,
) => {
  const types = memberTypes ?? [];
  const isAthlete = types.some(
    (memberType) => memberType.member_type === "athlete",
  );
  const isStudent = types.some(
    (memberType) => memberType.member_type === "student",
  );

  if (competitor && isAthlete) return null;
  if (!competitor && isStudent) return null;
  if (competitor && isStudent) return "athlete";
  if (!competitor && isAthlete) return "student";
  return null;
};

const getMemberUpdateData = (
  data: PersonalInfoFormValues,
  memberData: any,
) => ({
  first_name: getChangedValue(data.firstName, memberData?.first_name),
  last_name: getChangedValue(data.lastName, memberData?.last_name),
  graduation: getChangedValue(data.graduation, memberData?.graduation),
  id_number: getOptionalChangedValue(data.id_number, memberData?.id_number),
  gender: getChangedValue(data.gender, memberData?.gender),
  taxpayer_number: getOptionalChangedValue(
    data.taxNumber,
    memberData?.taxpayer_number,
  ),
  post_code: getOptionalChangedValue(data.postCode, memberData?.post_code),
  registration_date: getChangedValue(
    data.registrationDate,
    memberData?.registration_date,
  ),
  national_card_number: getOptionalChangedValue(
    data.cardNumber,
    memberData?.national_card_number,
  ),
  address: getOptionalChangedValue(data.address, memberData?.address),
  conditions: getOptionalChangedValue(data.conditions, memberData?.conditions),
  observations: getOptionalChangedValue(
    data.observations,
    memberData?.observations,
  ),
  member_type: getMemberTypeChange(data.competitor, memberData?.member_types),
  quotes_legible: getChangedValue(
    data.quotesLegible,
    memberData?.quotes_legible,
  ),
  birth_date: getChangedValue(data.birthDate, memberData?.birth_date),
  weight: getOptionalChangedValue(data.weight, memberData?.weight),
});

export default function PersonalInfoSection(
  props: Readonly<{ memberData: any }>,
) {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const { user } = useAuth();
  const userRole = user?.role;

  const [searchParams] = useSearchParams();
  const editField = searchParams.get("edit_field");

  const isValidated = props.memberData?.is_validated;

  useEffect(() => {
    if (editField === "weight") {
      if (watch("weight") === "N/A") {
        setValue("weight", "");
      }
      setIsEditMode(true);
    }
  }, [editField]);

  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [isDuplicateModalOpen, setIsDuplicateModalOpen] =
    useState<boolean>(false);
  const [isDeleteMemberModalOpen, setIsDeleteMemberModalOpen] =
    useState<boolean>(false);
  const [isWeightRedirectionModalOpen, setIsWeightRedirectionModalOpen] =
    useState<boolean>(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState<boolean>(false);
  const [requestType, setRequestType] = useState<RequestTypeEnum | null>(null);

  const handleRequestModalOpen = (requestType: RequestTypeEnum) => {
    setRequestType(requestType);
    setIsRequestModalOpen(true);
  };

  const handleRequestModalClose = () => {
    setIsRequestModalOpen(false);
  };

  const handleModalOpen = () => {
    setIsDeleteMemberModalOpen(true);
  };

  const handleModalClose = () => {
    setIsDeleteMemberModalOpen(false);
  };

  const handleDuplicateModalOpen = () => {
    setIsDuplicateModalOpen(true);
  };

  const handleDuplicateModalClose = () => {
    setIsDuplicateModalOpen(false);
  };

  const handleWeightModalOpen = () => {
    setIsWeightRedirectionModalOpen(true);
  };

  const handleWeightModalClose = () => {
    setIsWeightRedirectionModalOpen(false);
  };

  const patchMember = membersHooks.usePatchMemberData();

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    getValues,
    formState: { dirtyFields },
  } = useForm<PersonalInfoFormValues>({
    defaultValues: getFormDefaults(props.memberData),
  });

  useEffect(() => {
    reset(getFormDefaults(props.memberData));
  }, [props.memberData]);

  const onSubmit = (data: PersonalInfoFormValues) => {
    if (isFloat(data.weight)) {
      enqueueSnackbar(t("members.profile.weightMustBeNumber"), {
        variant: "error",
        anchorOrigin: {
          vertical: "top",
          horizontal: "center",
        },
        autoHideDuration: 5000,
        preventDuplicate: true,
      });
      return;
    }
    if (editField === "weight") {
      const payload = {
        personId: props.memberData?.id,
        data: { weight: data.weight },
      };
      patchMember.mutateAsync(payload, {
        onError: () => {
          setValue("weight", props.memberData?.weight);
        },
      });
      return;
    }

    if (Object.keys(dirtyFields).length === 0) {
      setIsEditMode(false);
      reset();
      return;
    }

    patchMember.mutate(
      {
        personId: props.memberData?.id,
        data: getMemberUpdateData(data, props.memberData),
      },
      {
        onSuccess: (response: any) => {
          setValue("age", response.data.age);
          if (editField === "weight") {
            handleWeightModalOpen();
          }
        },
        onError: () => {
          reset();
        },
      },
    );
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter") {
        event.preventDefault();
        document.getElementById("update_button")?.click();
      } else if (event.key === "Escape") {
        event.preventDefault();
        document.getElementById("escape_button")?.click();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const memberTypes: { member_type: string }[] =
    props.memberData?.member_types ?? [];
  const isCompetitorEligible = memberTypes.some(
    (memberType) =>
      memberType.member_type === "athlete" ||
      memberType.member_type === "student",
  );

  return (
    <Grid>
      <Grid
        size={12}
        container
        justifyContent={"flex-end"}
        mt={1}
        mb={3}
        spacing={1}
      >
        {
          <Grid>
            <Tooltip
              arrow
              title={
                props.memberData?.is_validated
                  ? t("members.profile.alreadyVerified")
                  : props.memberData?.request_status === null ||
                      props.memberData?.request_status !== "pending"
                    ? t("members.profile.askVerification")
                    : null
              }
            >
              <span>
                <Button
                  variant="outlined"
                  size="small"
                  disabled={
                    isValidated ||
                    props.memberData?.request_status === "pending"
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRequestModalOpen(RequestTypeEnum.VERIFY);
                  }}
                  startIcon={
                    props.memberData?.request_status === null ||
                    props.memberData?.request_status !== "pending" ? (
                      <VerifiedUser />
                    ) : (
                      <HourglassBottom />
                    )
                  }
                >
                  {props.memberData?.request_status === null ||
                  props.memberData?.request_status !== "pending"
                    ? t("members.profile.verificationButton")
                    : t("members.profile.pendingVerification")}
                </Button>
              </span>
            </Tooltip>
          </Grid>
        }
        <Grid>
          {["superuser", "subed_club"].includes(userRole!) ? (
            <Grid>
              <Tooltip
                title={
                  props.memberData?.member_types.length === 2
                    ? t("members.profile.duplicateLimit")
                    : null
                }
                arrow
              >
                <span>
                  <Button
                    variant="outlined"
                    size="small"
                    disabled={props.memberData?.member_types.length === 2}
                    onClick={() => handleDuplicateModalOpen()}
                    startIcon={<ContentCopy />}
                  >
                    {t("members.profile.duplicate")}
                  </Button>
                </span>
              </Tooltip>
            </Grid>
          ) : null}
        </Grid>
        {isEditMode ? (
          <>
            <Button
              id="update_button"
              variant="contained"
              color="success"
              size="small"
              onClick={() => {
                handleSubmit(onSubmit)();
                setIsEditMode(false);
              }}
              startIcon={<Update />}
            >
              {t("members.profile.update")}
            </Button>
            <Button
              id="escape_button"
              variant="contained"
              size="small"
              color="inherit"
              onClick={() => {
                reset();
                setIsEditMode(false);
              }}
              startIcon={<Clear />}
            >
              {t("members.profile.cancel")}
            </Button>
          </>
        ) : (
          <Button
            variant="contained"
            size="small"
            color="warning"
            onClick={() => {
              if (isEditMode === false) {
                if (getValues("address") === "N/A") {
                  setValue("address", "");
                }
                if (getValues("conditions") === "N/A") {
                  setValue("conditions", "");
                }
                if (getValues("observations") === "N/A") {
                  setValue("observations", "");
                }
              }
              setIsEditMode(true);
            }}
            startIcon={<Edit />}
          >
            {t("members.profile.edit")}
          </Button>
        )}
        {["main_admin", "superuser", "subed_club"].includes(userRole!) ? (
          <Tooltip
            arrow
            title={isValidated ? t("members.profile.removeVerified") : ""}
          >
            <span>
              <Button
                variant="contained"
                color="error"
                size="small"
                startIcon={<Delete />}
                disabled={isValidated}
                onClick={handleModalOpen}
              >
                {t("members.profile.remove")}
              </Button>
            </span>
          </Tooltip>
        ) : null}
      </Grid>
      {/* Main Info Section */}
      <SectionBlock
        icon={<Person sx={{ fontSize: 18 }} />}
        title={t("members.profile.personalInfo")}
        status={true}
        verified={props.memberData?.is_validated}
      >
        <FieldRow>
          <Grid container size={{ xs: 12, md: 6 }}>
            <FieldBox
              label={t("members.profile.firstName")}
              control={control}
              name="firstName"
              type="text"
              isEditMode={isEditMode}
              userRole={userRole}
              isValidated={isValidated}
            />
          </Grid>
          <Grid container size={{ xs: 12, md: 6 }}>
            <FieldBox
              label={t("members.profile.lastName")}
              control={control}
              name="lastName"
              type="text"
              isEditMode={isEditMode}
              userRole={userRole}
              isValidated={isValidated}
            />
          </Grid>
        </FieldRow>
        <FieldRow>
          <Grid container size={{ xs: 12, md: 6 }}>
            <FieldBox
              label={t("members.profile.birthDate")}
              control={control}
              name="birthDate"
              type="date"
              isEditMode={isEditMode}
              userRole={userRole}
              isValidated={isValidated}
            />
          </Grid>
          <Grid container size={{ xs: 12, md: 6 }}>
            <FieldBox
              label={t("members.profile.age")}
              control={control}
              name="age"
              type="number"
              isEditMode={isEditMode}
              userRole={userRole}
              isValidated={isValidated}
            />
          </Grid>
        </FieldRow>
        <FieldRow>
          <Grid container size={{ xs: 12, md: 6 }}>
            <FieldBox
              label={t("members.profile.idNumber", {
                platform: import.meta.env.VITE_DISPLAY_BUTTON_SIGLA,
              })}
              control={control}
              name="id_number"
              type="number"
              isEditMode={isEditMode}
              userRole={userRole}
              isValidated={isValidated}
            />
          </Grid>
          <Grid container size={{ xs: 12, md: 6 }}>
            <FieldBox
              label={t("members.profile.graduation")}
              control={control}
              name="graduation"
              type="dropdown"
              isEditMode={isEditMode}
              userRole={userRole}
              isValidated={isValidated}
              hasRequest
              is_validated={props.memberData?.is_validated}
              exam_request_status={props.memberData?.exam_request_status}
              handleOpen={() => handleRequestModalOpen(RequestTypeEnum.EXAMS)}
            />
          </Grid>
        </FieldRow>
        <FieldRow>
          <Grid container size={{ xs: 12, md: 6 }}>
            <FieldBox
              label={t("members.profile.gender")}
              control={control}
              name="gender"
              type="text"
              isEditMode={isEditMode}
              userRole={userRole}
              isValidated={isValidated}
            />
          </Grid>
          {["main_admin"].includes(userRole!) ? (
            <Grid container size={{ xs: 12, md: 6 }}>
              <FieldBox
                label={t("members.profile.club")}
                control={control}
                name="club"
                type="text"
                isEditMode={isEditMode}
                userRole={userRole}
                isValidated={isValidated}
              />
            </Grid>
          ) : null}
          {["subed_club", "single_admin"].includes(userRole!) ? (
            <Grid container size={{ xs: 12, md: 6 }}>
              <FieldBox
                label={t("members.profile.weight")}
                control={control}
                name="weight"
                type="number"
                isEditMode={isEditMode}
                userRole={userRole}
                isValidated={isValidated}
              />
            </Grid>
          ) : null}
        </FieldRow>
        {["subed_club", "single_admin"].includes(userRole!) ? (
          <FieldRow>
            <Grid container size={{ xs: 12, md: 6 }}>
              <FieldBox
                label={t("members.profile.paysDues")}
                control={control}
                name="quotesLegible"
                type="switch"
                isEditMode={isEditMode}
                userRole={userRole}
                isValidated={isValidated}
              />
            </Grid>
            {isCompetitorEligible ? (
              <Grid container size={{ xs: 12, md: 6 }}>
                <FieldBox
                  label={t("members.profile.athlete")}
                  control={control}
                  name="competitor"
                  type="switch"
                  isEditMode={isEditMode}
                  userRole={userRole}
                  isValidated={isValidated}
                />
              </Grid>
            ) : null}
          </FieldRow>
        ) : null}
        <FieldRow>
          <Grid container size={{ xs: 12, md: 6 }}>
            <FieldBox
              label={t("members.profile.registrationDate")}
              control={control}
              name="registrationDate"
              type="date"
              isEditMode={isEditMode}
              userRole={userRole}
              isValidated={isValidated}
            />
          </Grid>
        </FieldRow>
      </SectionBlock>
      <Grid m={5}></Grid>
      {/* Additional Info Section */}
      <SectionBlock
        icon={<InfoOutlined sx={{ fontSize: 18 }} />}
        title={t("members.profile.additionalDetails")}
        status={false}
        verified={false}
      >
        <FieldRow>
          <Grid container size={{ xs: 12, md: 6 }}>
            <FieldBox
              label={t("members.profile.address")}
              control={control}
              name="address"
              type="text"
              isEditMode={isEditMode}
              userRole={userRole}
              isValidated={isValidated}
            />
          </Grid>
          <Grid container size={{ xs: 12, md: 6 }}>
            <FieldBox
              label={t("members.profile.taxId")}
              control={control}
              name="taxNumber"
              type="number"
              isEditMode={isEditMode}
              userRole={userRole}
              isValidated={isValidated}
            />
          </Grid>
        </FieldRow>
        <FieldRow>
          <Grid container size={{ xs: 12, md: 6 }}>
            <FieldBox
              label={t("members.profile.nationalId")}
              control={control}
              name="cardNumber"
              type="number"
              isEditMode={isEditMode}
              userRole={userRole}
              isValidated={isValidated}
            />
          </Grid>
        </FieldRow>
        {["subed_club", "single_admin"].includes(userRole!) ? (
          <FieldRow>
            <Grid container size={12}>
              <FieldBox
                label={t("members.profile.medicalConditions")}
                control={control}
                name="conditions"
                type="text"
                isEditMode={isEditMode}
                userRole={userRole}
                isValidated={isValidated}
              />
            </Grid>
          </FieldRow>
        ) : null}
        {["subed_club", "single_admin"].includes(userRole!) ? (
          <Grid container py={1.5} size={12}>
            <FieldBox
              label={t("members.profile.observations")}
              control={control}
              name="observations"
              type="text"
              isEditMode={isEditMode}
              userRole={userRole}
              isValidated={isValidated}
            />
          </Grid>
        ) : null}
      </SectionBlock>

      <DuplicateMemberModal
        handleModalClose={handleDuplicateModalClose}
        isModalOpen={isDuplicateModalOpen}
        memberData={props.memberData}
      ></DuplicateMemberModal>
      <DeleteMemberModal
        from="Atletas"
        handleModalClose={handleModalClose}
        handleModalOpen={handleModalOpen}
        isModalOpen={isDeleteMemberModalOpen}
        id={props.memberData?.id}
      ></DeleteMemberModal>
      <WeightConfirmModal
        handleModalClose={handleWeightModalClose}
        isModalOpen={isWeightRedirectionModalOpen}
        id={searchParams.get("event_id")}
      ></WeightConfirmModal>
      <RequestModal
        id={props.memberData?.id}
        isOpen={isRequestModalOpen}
        handleClose={handleRequestModalClose}
        requestType={requestType!}
      ></RequestModal>
    </Grid>
  );
}

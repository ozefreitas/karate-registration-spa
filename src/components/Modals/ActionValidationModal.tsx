import {
  Dialog,
  DialogContent,
  Slide,
  Button,
  DialogActions,
  DialogTitle,
  Stack,
  TextField,
  MenuItem,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import { TransitionProps } from "notistack";
import { membersHooks } from "../../hooks";
import { GraduationsOptions } from "../../config";
import { useTranslation } from "react-i18next";

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<unknown>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});
export default function ActionValidationModal(
  props: Readonly<{
    isOpen: boolean;
    handleClose: any;
    id: string;
    request_type: "general" | "verify" | "exams";
    type: "approve" | "reject" | null;
    personData?: any;
  }>,
) {
  const { t } = useTranslation();
  const [requestText, setRequestText] = useState("");
  const [selectedGrad, setSelectedGrad] = useState(
    props.personData?.graduation ?? "",
  );

  const patchMember = membersHooks.usePatchMemberData();

  useEffect(() => {
    if (props.personData !== undefined) {
      setSelectedGrad(props.personData.graduation);
    }
  }, [props.personData]);

  const patchMemberValidationStatus =
    membersHooks.usePatchMemberValidationRequest();

  const onSubmit = () => {
    patchMemberValidationStatus.mutate({
      validationId: props.id,
      data: {
        status: props.type === "approve" ? "approved" : "rejected",
        request_type: props.request_type,
        admin_comment: requestText,
      },
    });

    // only calls the member patch if selected graduation is different from original
    if (
      props.request_type === "exams" &&
      props.personData.graduation !== selectedGrad
    ) {
      const payload = {
        personId: props.personData.id,
        data: { graduation: selectedGrad },
      };
      patchMember.mutate(payload);
    }
    props.handleClose();
  };

  return (
    <Dialog
      open={props.isOpen}
      onClose={props.handleClose}
      slots={{
        transition: Transition,
      }}
    >
      <DialogTitle variant="h5" sx={{ p: 3 }}>
        {props.request_type === "verify"
          ? t(
              props.type === "approve"
                ? "adminSettings.validation.verifyApproveTitle"
                : "adminSettings.validation.verifyRejectTitle",
            )
          : t(
              props.type === "approve"
                ? "adminSettings.validation.examApproveTitle"
                : "adminSettings.validation.examRejectTitle",
            )}
      </DialogTitle>
      <DialogContent
        sx={{
          borderBottom: "1px solid lightgrey",
          borderTop: "1px solid lightgrey",
        }}
      >
        {props.type === "approve" && props.request_type === "verify" ? (
          <>
            <p>{t("adminSettings.validation.verifyApproveIntro")}</p>
            <p>{t("adminSettings.validation.verifyApproveMessage")}</p>
          </>
        ) : props.request_type === "verify" && props.type === "reject" ? (
          <>
            <p>{t("adminSettings.validation.verifyRejectIntro")}</p>
            <p>{t("adminSettings.validation.verifyRejectMessage")}</p>
          </>
        ) : props.request_type === "exams" && props.type === "approve" ? (
          <p>{t("adminSettings.validation.examApproveIntro")}</p>
        ) : (
          <>
            <p>{t("adminSettings.validation.examRejectIntro")}</p>
            <p>{t("adminSettings.validation.examRejectMessage")}</p>
          </>
        )}
        {props.request_type === "exams" && props.type === "approve" ? (
          <TextField
            sx={{ mt: 1 }}
            color="warning"
            variant="outlined"
            label={t("adminSettings.validation.graduation")}
            fullWidth
            select
            value={selectedGrad}
            helperText={t("adminSettings.validation.lowerGradesHelp")}
            onChange={(e) => {
              setSelectedGrad(e.target.value);
            }}
          >
            {GraduationsOptions.map((item, index) => {
              const isLowerOrEqual = item.value >= props.personData.graduation;

              return (
                <MenuItem
                  key={index}
                  value={item.value}
                  sx={{
                    color: isLowerOrEqual ? "grey.500" : "text.primary",
                  }}
                >
                  {item.label}
                </MenuItem>
              );
            })}
          </TextField>
        ) : null}
        {props.request_type === "exams" && props.type === "approve" ? (
          <p>{t("adminSettings.validation.examApproveMessage")}</p>
        ) : null}
        <TextField
          color="warning"
          variant={"outlined"}
          label={t("adminSettings.validation.message")}
          fullWidth
          multiline
          maxRows={5}
          value={requestText}
          onChange={(e) => {
            setRequestText(e.target.value);
          }}
        />
      </DialogContent>
      <DialogActions>
        <Stack
          direction={{
            xs: "row-reverse",
            sm: "row",
          }}
          sx={{
            p: 2,
            gap: 3,
            flexShrink: 0,
            alignSelf: { xs: "flex-end", sm: "center" },
          }}
        >
          <Button size="small" onClick={() => onSubmit()} variant="contained">
            {t("common.confirm")}
          </Button>
          <Button
            size="small"
            onClick={() => {
              props.handleClose();
            }}
          >
            {t("common.cancel")}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}

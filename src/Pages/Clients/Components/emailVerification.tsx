import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Input, Popover, Tag, Tooltip } from "antd";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import { MdVerified } from "react-icons/md";
import { PiWarningCircleLight } from "react-icons/pi";
import {
  useSendEmailVerificationCodeMutation,
  useVerifyCustomerEmailMutation,
} from "../../../components/APIs/ClientQuery/CLIENTS_QUERY";
import { handleApiError } from "../../../components/Utilities/helper";

type EmailVerificationProps = {
  customerId: string | number;
  email: string;
  isEmailVerified?: boolean;
  emailVerifiedAt?: string | null;
};

// Verified / not verified sign next to the customer's email. When not verified, staff can send a
// 6-digit code to the email and enter the code the customer reads to them.
const EmailVerification = ({ customerId, email, isEmailVerified, emailVerifiedAt }: EmailVerificationProps) => {
  const { t } = useTranslation();
  const [code, setCode] = useState("");
  const [open, setOpen] = useState(false);

  const [sendCode, { isLoading: isSending }] = useSendEmailVerificationCodeMutation();
  const [verifyEmail, { isLoading: isVerifying }] = useVerifyCustomerEmailMutation();

  const handleSend = async () => {
    try {
      await sendCode({ customerId }).unwrap();
      toast.success(t("EMAIL_CODE_SENT", { email }));
      setOpen(true);
    } catch (error) {
      handleApiError(error, t("EMAIL_CODE_SEND_FAILED"));
    }
  };

  const handleVerify = async () => {
    try {
      await verifyEmail({ customerId, code: code.trim() }).unwrap();
      toast.success(t("EMAIL_VERIFIED_SUCCESS"));
      setOpen(false);
      setCode("");
    } catch (error) {
      handleApiError(error, t("EMAIL_VERIFY_FAILED"));
    }
  };

  if (isEmailVerified) {
    return (
      <Tooltip title={emailVerifiedAt ? dayjs(emailVerifiedAt).format("DD-MM-YYYY hh:mm A") : undefined}>
        <Tag color="success" icon={<MdVerified className="inline me-1" />} className="rounded-full">
          {t("EMAIL_VERIFIED")}
        </Tag>
      </Tooltip>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Tag color="warning" icon={<PiWarningCircleLight className="inline me-1" />} className="rounded-full">
        {t("EMAIL_NOT_VERIFIED")}
      </Tag>
      <Button size="small" loading={isSending} onClick={handleSend}>
        {t("SEND_VERIFICATION_CODE")}
      </Button>
      <Popover
        open={open}
        onOpenChange={setOpen}
        trigger="click"
        title={t("ENTER_VERIFICATION_CODE")}
        content={
          <div className="flex items-center gap-2">
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              onPressEnter={handleVerify}
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              className="w-32 font-mono tracking-widest text-center"
            />
            <Button
              type="primary"
              className="bg-mainColor"
              loading={isVerifying}
              disabled={code.length !== 6}
              onClick={handleVerify}
            >
              {t("VERIFY")}
            </Button>
          </div>
        }
      >
        <Button size="small" type="link" className="p-0">
          {t("ENTER_VERIFICATION_CODE")}
        </Button>
      </Popover>
    </span>
  );
};

export default EmailVerification;

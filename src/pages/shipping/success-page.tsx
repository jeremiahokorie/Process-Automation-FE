// import { useNavigate } from "react-router-dom";
// import { Button } from "@/components/ui/button";

interface IProps {
  merchantId?: number | string;
  setActiveStep: React.Dispatch<React.SetStateAction<number>>;
}

export default function SuccessPage({ setActiveStep }: IProps) {
  // const navigate = useNavigate();
  console.log({ setActiveStep });

  return (
    <div className="flex flex-col items-center gap-y-3 justify-center max-w-xl mx-auto">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={60}
        height={60}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-green-500"
      >
        <circle cx={12} cy={12} r={10} />
        <path d="m9 12 2 2 4-4" />
      </svg>

      <h4 className="text-2xl font-bold">Completed</h4>
      <p className="text-center">
        The merchant creation was successfully processed. You can proceed on the
        merchant profile page to upload all required KYC documents by clicking
        the continue with KYC upload button or you can click the create new
        merchant button to add another merchant. If you need support, send an
        email to support@etranzactng.com
      </p>
      {/* <div className="flex gap-3 mt-4">
                <Button onClick={() => setActiveStep(1)}>Create New Merchant</Button>
                {merchantId && (
                    <Button
                        variant="success"
                        onClick={() => {
                            handleClose();
                            navigate(`/merchants/profile/documents?m=${merchantId}`);
                            setActiveStep(1);
                        }}
                    >
                        Continue with KYC upload
                    </Button>
                )}
            </div> */}
    </div>
  );
}

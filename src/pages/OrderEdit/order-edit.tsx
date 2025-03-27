import { getOrderByWayBillNumber } from "@/api/shipping/use-get-order-edit";
import { Button } from "@/components/ui/button";
// import { SelectField } from "@/components/ui/forms";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { editshipping } from "@/validations/edit-order-schema";
import ConfirmAlert from "@/components/ui/alert-dialog/confirm-alert";
import SummaryAlert from "@/components/ui/alert-dialog/summary-alert";
import useMutateEditPickup from "@/api/shipping/use-mutate-edit-pickup";
import { useNavigate } from "react-router-dom";
// import { toast } from "sonner";
import useGetCities from "@/api/shipping/use-get-cities";
import useGetDropOffAddress from "@/api/shipping/use-get-dropoff-address";
import useGetPaymentTypes from "@/api/shipping/use-get-payment-types";
import useGetDeliveryOption from "@/api/shipping/use-get-delivery-option";
import { nairaFormat } from "@/lib/helpers";
import { pickupType } from "@/lib/constants";
import AuthHTTP from "@/lib/http-client";
import { MessagesSquare, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DisplayIcon } from "@/components";
import config from "@/@config";
import FeeDetailsSkeletonLoader from "@/components/FeeDetailsSkeletonLoader";
import FloatingTextField from "@/components/ui/forms/floating-input";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";

export interface ItemProps {
  cityCode?: string;
  cityName: number;
}
export interface DeliveryProps {
  townId: string;
  townName: string;
}

const OrderEdit = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [calculatingFee, setCalculatingFee] = useState(false);
  const [waybill, setWayBill] = useState("");
  const [orderResponse, setOrderResponse] = useState({}) as any;
  const [showStepper, setShowStepper] = useState(false);
  const [alert, setAlert] = useState(false);
  const [summary, setSummary] = useState(false);
  const [feeDetails, setFeeDetails] = useState<any>({});
  const [successDetails, setSuccessDetails] = useState<any>({});
  const [getWayBill, setGetWayBill] = useState("");

  const shipOrderItems = orderResponse?.shipmentItems;

  const { watch, control, handleSubmit, setValue } = useForm<any>({
    resolver: yupResolver(editshipping),
    mode: "onChange",
    defaultValues: {
      senderName: "",
      senderPhone: "",
      senderEmail: "",
      senderCity: {},
      senderAddress: "",
      senderTownID: {},
      recipientName: "",
      recipientEmail: "",
      recipientAddress: "",
      recipientCity: {},
      recipientPhone: "",
      recipientTownID: {},
      description: "",
      weight: "",
      paymentType: "",
      deliveryType: "",
      orderNo: "",
      pickupType: "",
      shipmentItems: shipOrderItems,
    },
  });

  //   package information starts here
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "shipmentItems",
  });

  const { data: paymentTypes } = useGetPaymentTypes();
  const { data: deliveryTypes } = useGetDeliveryOption();
  const { isPending: pendingUpdate, mutate: editPickUpOrder } =
    useMutateEditPickup();

  const watchWeight = watch("weight");
  const watchSenderTown = watch("senderTownID");
  const watchSenderCity = watch("senderCity");
  const watchRecipientCity = watch("recipientCity");

  const handleWayBillSubmit = async (e: any) => {
    e.preventDefault();
    if (waybill === "") return;
    try {
      setLoading(true);
      const response = await getOrderByWayBillNumber({
        waybillNumber: waybill,
      });

      if (response?.length > 0) {
        setShowStepper(true);
        setOrderResponse(response[0]);
      } else toast.info("Info", { description: "Waybill Number Not Found" });
      setLoading(false);
    } catch (error) {
      console.log({ error });
      setLoading(false);
    }
  };

  const fetchDeliveryFee = useCallback(async () => {
    const calculateFee = {
      destination: watchRecipientCity,
      origin: watchSenderCity,
      weight: Number(watchWeight),
      pickupType: "1",
      onForwardingTownID: watchSenderTown,
    };
    setCalculatingFee(true);
    try {
      const response = await AuthHTTP.post(
        "/api/operations/DeliveryFee",
        calculateFee,
      );
      console.log("Delivery fee response:", response);
      // setCalculatedFee(response);
      setFeeDetails(response);
    } catch (error) {
      console.error("Error fetching delivery fee:", error);
    } finally {
      setCalculatingFee(false);
    }
  }, [watchRecipientCity, watchSenderCity, watchSenderTown, watchWeight]);

  useEffect(() => {
    if (watchWeight) {
      fetchDeliveryFee();
    }
  }, [fetchDeliveryFee, watchWeight]);

  // useEffect(() => {
  //   const calculateFee = {
  //     destination: watchRecipientCity,
  //     origin: watchSenderCity,
  //     weight: Number(watchWeight),
  //     pickupType: "1",
  //     onForwardingTownID: watchSenderTown,
  //   };

  //   const fetchDeliveryFee = async () => {
  //     try {
  //       const response = await AuthHTTP.post(
  //         "/api/operations/DeliveryFee",
  //         calculateFee
  //       );
  //       console.log("Delivery fee response:", response);
  //       // setCalculatedFee(response);
  //       setFeeDetails(response);
  //     } catch (error) {
  //       console.error("Error fetching delivery fee:", error);
  //     }
  //   };

  //   fetchDeliveryFee(); // Trigger the mutation
  // }, [watchRecipientCity, watchSenderCity, watchSenderTown, watchWeight]);

  const formatPaymentTypes = useMemo(() => {
    return paymentTypes?.map((item: any) => ({
      value: item.paymentType,
      label: item.paymentType,
    }));
  }, [paymentTypes]);

  const formatDeliveryTypes = useMemo(() => {
    return deliveryTypes?.map((item: any) => ({
      value: item.deliveryTypeName,
      label: item.deliveryTypeName,
    }));
  }, [deliveryTypes]);

  //   sender information starts here
  const cityCode = watch("senderCity");

  const fetchSenderDataOption = useMemo(() => {
    const params: any = {};
    if (cityCode) {
      params.cityCode = cityCode;
    }
    return params;
  }, [cityCode]);

  const { data: senderCities } = useGetCities();
  const { data: senderdropoffaddress } = useGetDropOffAddress(
    fetchSenderDataOption,
  );

  const formatSenderDeliveryTown = useMemo(() => {
    return senderdropoffaddress?.map((item: DeliveryProps) => ({
      value: item.townId,
      label: item.townName,
    }));
  }, [senderdropoffaddress]);

  const formatSenderCities = useMemo(() => {
    return senderCities?.map((item: ItemProps) => ({
      value: item.cityCode,
      label: item.cityName,
    }));
  }, [senderCities]);

  const formatSenderCity = useCallback(
    (senderCity: any) => {
      const matchedCity = formatSenderCities?.find(
        (city: any) => city.value === senderCity,
      );
      return matchedCity
        ? matchedCity
        : { value: senderCity, label: senderCity };
    },
    [formatSenderCities],
  );

  //   recipient information starts here.
  const recipientCityCode = watch("recipientCity");

  const fetchDataOption = useMemo(() => {
    const params: any = {};
    if (recipientCityCode) {
      params.cityCode = recipientCityCode;
    }
    return params;
  }, [recipientCityCode]);

  const { data: cities } = useGetCities();
  const { data: dropoffaddress } = useGetDropOffAddress(fetchDataOption);

  const formatDeliveryTown = useMemo(() => {
    return dropoffaddress?.map((item: DeliveryProps) => ({
      value: item.townId,
      label: item.townName,
    }));
  }, [dropoffaddress]);

  const formatCities = useMemo(() => {
    return cities?.map((item: ItemProps) => ({
      value: item.cityCode,
      label: item.cityName,
    }));
  }, [cities]);

  const formatRecipientCity = useCallback(
    (recipientCity: any) => {
      const matchedCity = formatCities?.find(
        (city: any) => city.value === recipientCity,
      );
      return matchedCity
        ? matchedCity
        : { value: recipientCity, label: recipientCity };
    },
    [formatCities],
  );

  useEffect(() => {
    setValue("senderName", orderResponse?.senderName);
    setValue("senderPhone", orderResponse?.senderPhone);
    setValue("senderEmail", orderResponse?.senderEmail);
    setValue("senderAddress", orderResponse?.senderAddress);
    setValue("senderCity", orderResponse?.senderCity);
    if (orderResponse?.senderCity) {
      setValue("senderTownID", Number(orderResponse?.senderTownID));
    }

    setValue("recipientName", orderResponse?.recipientName);
    setValue("recipientCity", orderResponse?.recipientCity);
    if (orderResponse?.recipientCity) {
      setValue("recipientTownID", Number(orderResponse?.recipientTownID));
    }
    setValue("recipientAddress", orderResponse?.recipientAddress);
    setValue("recipientPhone", orderResponse?.recipientPhone);
    setValue("recipientEmail", orderResponse?.recipientEmail);

    setValue("weight", orderResponse?.weight);
    setValue("description", orderResponse?.description);
    setValue("orderNo", orderResponse?.orderNo);
    setValue("pickupType", orderResponse?.pickupType);
    setValue("paymentType", orderResponse?.paymentType);
    setValue("deliveryType", orderResponse?.deliveryType);

    if (
      orderResponse?.shipmentItems &&
      orderResponse.shipmentItems.length > 0
    ) {
      replace(orderResponse?.shipmentItems);
    }
  }, [formatSenderCity, setValue, orderResponse, formatRecipientCity, replace]);

  const processFormEdit = async (data: any) => {
    const { pickupType, ...remainData } = data;
    console.log(pickupType);

    const formattedData = {
      ...remainData,
      senderCity: remainData?.senderCity,
      senderTownID: String(remainData?.senderTownID),
      recipientCity: remainData?.recipientCity,
      recipientTownID: String(remainData?.recipientTownID),
      // senderCity: remainData?.senderCity?.value,
      // senderTownID: String(remainData?.senderTownID?.value),
      // recipientCity: remainData?.recipientCity?.value,
      // recipientTownID: String(remainData?.recipientTownID?.value),
      pickupType: "1",
      waybillNumber: orderResponse?.waybillNumber,
      orderDate: orderResponse?.orderDate,
      currentStatus: orderResponse?.currentStatus,
    };

    editPickUpOrder(formattedData, {
      onSuccess: (res) => {
        if (res?.data?.transStatus === "Success") {
          toast.success("Successful", {
            description: res?.data?.transStatusDetails,
          });
          setSummary(true);
          setAlert(false);
          setSuccessDetails(res.data);
          setGetWayBill(res?.data?.waybillNumber);
        } else if (res?.data?.transStatus === "Failed") {
          toast.error("Failed", { description: res?.data?.transStatusDetails });
        }
      },
      onError: (err: any) => {
        console.log({ err });
        toast.error("Failed", { description: err?.response?.data?.Message });
      },
    });
  };

  // PRINT WAYBILL  printWaybillByWayBillNumber
  const handlePrint = () => {
    // Construct the URL for the waybill PDF
    // const printUrl = `${config.wayBillPrintBaseUrl}?WaybillNumber=${waybillNumber}`;
    const printUrl = `${config.wayBillPrintBaseUrl}/GuestReports/PrintSingleWaybill.aspx?WaybillNumber=${getWayBill}`;

    // Define popup window size and position
    const width = 800;
    const height = 900;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;

    const isMobile =
      /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
      window.innerWidth < 768;

    // window.open(printUrl, "_blank");
    if (isMobile) {
      // Open in a new tab on mobile
      window.open(printUrl, "_blank");
    } else {
      // Open a popup window on desktop
      window.open(
        printUrl,
        "PrintWaybillWindow",
        `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`,
      );
    }
  };

  return (
    <section className="p-4">
      <div className="flex items-center gap-5 py-5">
        <DisplayIcon icon={<MessagesSquare size={18} color="black" />} />
        <div>
          <p className="text-lg font-medium">Edit Order</p>
          <p className="text-sm text-gray-500">Edit all pending order</p>
        </div>
      </div>
      <div>
        <form className="flex items-center gap-6">
          <div className="max-w-md">
            <h2 className="text-base font-bold pb-2">WayBill Number</h2>
            <input
              placeholder="enter waybill number"
              type="text"
              name="waybill"
              value={waybill}
              onChange={(e) => setWayBill(e.target.value)}
              className="py-3"
            />
          </div>
          <div className="pt-8">
            <Button
              className="text-white hover:bg-flame md:w-44 py-6"
              type="submit"
              label="Edit"
              onClick={handleWayBillSubmit}
              isLoading={loading}
            />
          </div>
        </form>
      </div>
      <div className="py-5">
        {showStepper && (
          <section>
            {/* sender information */}
            <div>
              <div className="rounded-lg border shadow-lg p-4">
                <h2 className="text-base font-semibold uppercase">
                  <span className="text-deepblue p-2 rounded-md">
                    Sender Information
                  </span>
                </h2>
                {/* <p className="text-sm leading-6 ">
                Provide your Sender Information.
              </p> */}
                <div className="mt-5 grid lg:grid-cols-1 md:grid-cols-2 gap-x-6 md:gap-y-2 gap-y-2 sm:grid-cols-2">
                  <div className="grid lg:grid-cols-3 grid-cols-1 gap-3">
                    <div>
                      <FloatingTextField
                        label="Sender Name"
                        control={control}
                        name="senderName"
                      />
                    </div>
                    <div>
                      <FloatingTextField
                        label="Sender Phone"
                        control={control}
                        name="senderPhone"
                      />
                    </div>
                    <div>
                      <FloatingTextField
                        label="Sender Email Address"
                        control={control}
                        name="senderEmail"
                      />
                    </div>
                  </div>

                  <div className="grid lg:grid-cols-3 grid-cols-1 gap-3">
                    <div>
                      <FloatingSelectField
                        label="Select Pickup City"
                        name="senderCity"
                        options={formatCities}
                        control={control}
                      />
                    </div>
                    <div>
                      <FloatingSelectField
                        label="Pickup Town"
                        name="senderTownID"
                        options={formatSenderDeliveryTown}
                        control={control}
                      />
                    </div>
                    {/* <div>
                      <ReactSelect
                        label="Select Pickup City"
                        control={control}
                        name="senderCity"
                        options={formatSenderCities}
                        isLoading={isLoadingSenderCities}
                        isDisabled={isLoadingSenderCities}
                      />
                    </div>
                    <div>
                      <ReactSelect
                        label="Pickup Town"
                        control={control}
                        name="senderTownID"
                        options={formatSenderDeliveryTown}
                        isLoading={isLoadingSenderTown}
                        isDisabled={isLoadingSenderTown}
                      />
                    </div> */}
                    <div className="">
                      <FloatingTextField
                        label="Sender Address"
                        control={control}
                        name="senderAddress"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* recipient information */}
            <div className="mt-5 rounded-lg border shadow-lg p-4">
              <h2 className="text-sm font-semibold leading-7 text-gray-900 uppercase">
                <span className="text-deepblue p-2 rounded-md">
                  Recipient Information
                </span>
              </h2>
              <div className="mt-5 grid lg:grid-cols-1 grid-cols-1 gap-x-6 md:gap-y-2 gap-y-4 sm:grid-cols-2">
                <div className="grid lg:grid-cols-3 grid-cols-1 gap-3">
                  <div>
                    <FloatingTextField
                      label="Recipient Name"
                      control={control}
                      name="recipientName"
                    />
                  </div>
                  <div>
                    <FloatingTextField
                      label="Recipient Phone"
                      control={control}
                      name="recipientPhone"
                    />
                  </div>
                  <div className="">
                    <div>
                      <FloatingTextField
                        label="Recipient Email Address"
                        control={control}
                        name="recipientEmail"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid lg:grid-cols-3 grid-cols-1 gap-3">
                  <div>
                    <FloatingSelectField
                      label="Delivery City"
                      name="recipientCity"
                      options={formatCities}
                      control={control}
                    />
                  </div>
                  <div>
                    <FloatingSelectField
                      label="Delivery Town"
                      name="recipientTownID"
                      options={formatDeliveryTown}
                      control={control}
                    />
                  </div>
                  {/* <div>
                    <ReactSelect
                      label="Delivery City"
                      control={control}
                      name="recipientCity"
                      options={formatCities}
                      isLoading={isLoading}
                      isDisabled={isLoading}
                    />
                  </div>
                  <div>
                    <ReactSelect
                      label="Delivery Town"
                      control={control}
                      name="recipientTownID"
                      options={formatDeliveryTown}
                      isLoading={isLoadingDeliveryTown}
                      isDisabled={isLoadingDeliveryTown}
                    />
                  </div> */}
                  <div className="">
                    <FloatingTextField
                      label="Recipient Address"
                      control={control}
                      name="recipientAddress"
                    />
                  </div>
                </div>
              </div>
            </div>
            {/* package information */}
            <div className="rounded-lg border shadow-lg p-4 mt-3">
              <div className="mt-3">
                <h2 className="text-base font-semibold leading-7 text-gray-900 uppercase">
                  <span className="text-deepblue p-2 rounded-md">
                    Package Information
                  </span>
                </h2>

                <div className="mt-5 grid lg:grid-cols-1 md:grid-cols-1 gap-x-6 md:gap-y-4 gap-y-2 sm:grid-cols-2">
                  <div className=" grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-3">
                    <div className="mt-1">
                      <FloatingSelectField
                        label="Pickup Type"
                        control={control}
                        options={pickupType}
                        name="pickupType"
                      />
                    </div>
                    <div className="mt-1">
                      <FloatingSelectField
                        label="Delivery Type"
                        control={control}
                        options={formatDeliveryTypes}
                        name="deliveryType"
                      />
                    </div>
                    <div className="mt-1">
                      <FloatingSelectField
                        label="Payment Option"
                        control={control}
                        options={formatPaymentTypes}
                        name="paymentType"
                      />
                    </div>
                    <div className="mt-1">
                      <FloatingTextField
                        label="Order No"
                        control={control}
                        name="orderNo"
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2  grid-cols-1 gap-3">
                    <div>
                      <FloatingTextField
                        label="Package Description"
                        control={control}
                        name="description"
                      />
                    </div>
                    <div>
                      <FloatingTextField
                        label="Package Weight(KG)"
                        control={control}
                        name="weight"
                        type="number"
                      />
                    </div>
                  </div>
                </div>

                {calculatingFee ? (
                  <div className="pt-4">
                    <FeeDetailsSkeletonLoader />
                  </div>
                ) : (
                  feeDetails?.data?.totalAmount > 0 && (
                    <>
                      <h2 className="text-base font-semibold leading-7 text-gray-900 py-3">
                        Delivery Fee Details
                      </h2>
                      <div className="flex md:flex-row flex-col justify-around gap-10 border p-3">
                        <div className="flex gap-4 items-center justify-between">
                          <h3 className="text-gray-500 text-base xl:text-base/5">
                            Delivery Fee:
                          </h3>
                          <p className="text-base">
                            {nairaFormat.format(feeDetails?.data?.deliveryFee)}
                          </p>
                        </div>
                        <div className="flex gap-4 items-center justify-between">
                          <h3 className="text-gray-500 text-base xl:text-base/5">
                            VAT Amount:
                          </h3>
                          {nairaFormat.format(feeDetails?.data?.vatAmount)}
                        </div>
                        <div className="flex gap-4 items-cente justify-between">
                          <h3 className="text-gray-500 text-base xl:text-base/5">
                            Total Amount (Delivery Fee + VAT Amount):
                          </h3>
                          {nairaFormat.format(feeDetails?.data?.totalAmount)}
                        </div>
                      </div>
                    </>
                  )
                )}

                <h2 className="text-base font-semibold leading-7 text-gray-900 py-5">
                  Item Details
                </h2>
                <div className="flex justify-end">
                  <Button
                    className=" text-white hover:bg-flame"
                    type="button"
                    label="Add Item"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      append({
                        itemName: "",
                        itemUnitCost: "",
                        itemQuantity: "",
                        itemColour: "",
                        itemSize: "",
                      });
                    }}
                  />
                </div>

                {fields.map((field, index, arr) => {
                  return (
                    <div>
                      <div
                        className="flex items-center justify-between pt-3"
                        key={field.id}
                      >
                        <h4 className="text-green-600 text-lg">
                          Shipment Items {index + 1}
                        </h4>
                        {arr.length > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => remove(index)}
                          >
                            <Trash2 size={20} color="red" />
                          </Button>
                        )}
                      </div>
                      <div className="grid lg:grid-cols-5 md:grid-cols-1 gap-x-6 md:gap-y-4 gap-y-2 sm:grid-cols-2">
                        <div className="mt-2">
                          <FloatingTextField
                            label="Item Name"
                            control={control}
                            name={`shipmentItems.${index}.itemName`}
                          />
                        </div>
                        <div className="mt-2">
                          <FloatingTextField
                            label="Item Unit Cost"
                            control={control}
                            name={`shipmentItems.${index}.itemUnitCost`}
                            type="number"
                          />
                        </div>
                        <div className="mt-2">
                          <FloatingTextField
                            label="Item Quantity"
                            control={control}
                            name={`shipmentItems.${index}.itemQuantity`}
                            type="number"
                          />
                        </div>
                        <div className="mt-2">
                          <FloatingTextField
                            label="Item Color"
                            control={control}
                            name={`shipmentItems.${index}.itemColour`}
                          />
                        </div>
                        <div className="mt-2">
                          <FloatingTextField
                            label="Item Size"
                            control={control}
                            name={`shipmentItems.${index}.itemSize`}
                            type="number"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="py-5">
              <Button
                onClick={() => setAlert(true)}
                className="bg-flame text-white hover:bg-flame"
              >
                Confirm Edit
              </Button>
            </div>
          </section>
        )}

        <ConfirmAlert
          open={alert}
          handleSubmit={handleSubmit(processFormEdit)}
          handleClose={() => setAlert(false)}
          isPending={pendingUpdate}
        />
        <SummaryAlert
          open={summary}
          handlePrint={handlePrint}
          handleClose={() => navigate("/dashboard")}
          reload={() => window.location.reload()}
          successDetails={successDetails}
        />
      </div>
    </section>
  );
};

export default OrderEdit;

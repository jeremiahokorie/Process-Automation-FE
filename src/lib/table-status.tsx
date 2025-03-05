export enum Status {
  Failed = "Failed",
  Successful = "Successful",
}

export const getTableStatus = (status: Status) => {
  switch (status) {
    case Status.Failed:
      return {
        color: "text-red-500",
        title: "Failed",
        variant: "danger",
        bgColor: "bg-white",
      };
    case Status.Successful:
      return {
        color: "text-warning",
        title: "Successful",
        variant: "success",
        bgColor: "bg-white",
      };
    default:
      return {
        color: "text-gray-500",
        title: "Unknown",
        variant: "danger",
        bgColor: "bg-none",
      };
  }
};

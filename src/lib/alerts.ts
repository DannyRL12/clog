import Swal from "sweetalert2";

export const showSuccessAlert = (title: string, text?: string) => {
  return Swal.fire({
    icon: "success",
    title,
    text,
    confirmButtonColor: "#2e89ff",
    timer: 3000,
    timerProgressBar: true,
  });
};

export const showErrorAlert = (title: string, text?: string) => {
  return Swal.fire({
    icon: "error",
    title,
    text,
    confirmButtonColor: "#2e89ff",
  });
};

export const showConfirmAlert = (title: string, text?: string) => {
  return Swal.fire({
    icon: "question",
    title,
    text,
    showCancelButton: true,
    confirmButtonColor: "#2e89ff",
    cancelButtonColor: "#dc2626",
    confirmButtonText: "Oui",
    cancelButtonText: "Annuler",
  });
};

export const showInfoAlert = (title: string, html?: string) => {
  return Swal.fire({
    icon: "info",
    title,
    html,
    confirmButtonColor: "#2e89ff",
    width: "500px",
  });
};

export const showEditDialog = (
  title: string,
  currentValue: string,
  placeholder: string = "",
) => {
  return Swal.fire({
    title,
    input: "textarea",
    inputValue: currentValue,
    inputPlaceholder: placeholder,
    showCancelButton: true,
    confirmButtonColor: "#2e89ff",
    cancelButtonColor: "#6b7280",
    confirmButtonText: "Sauvegarder",
    cancelButtonText: "Annuler",
    inputValidator: (value) => {
      if (!value) {
        return "Veuillez entrer une note!";
      }
    },
  });
};

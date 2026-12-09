const totalMonitors = document.getElementById("total-monitors");

const monitorsBody = document.getElementById("monitors-body");

function renderMonitors(monitors) {
  monitorsBody.replaceChildren();

  monitors.forEach((monitor) => {
    const row = document.createElement("tr");

    // اسم الموقع
    const nameCell = document.createElement("td");
    nameCell.textContent = monitor.name;
    row.appendChild(nameCell);

    // رابط الموقع
    const urlCell = document.createElement("td");
    urlCell.textContent = monitor.url;
    row.appendChild(urlCell);

    // حالة المراقبة
    const statusCell = document.createElement("td");
    statusCell.textContent = monitor.is_active === 1 ? "Pending" : "Paused";
    row.appendChild(statusCell);

    // سرعة الاستجابة
    const responseCell = document.createElement("td");
    responseCell.textContent = "—";
    row.appendChild(responseCell);

    // أزرار التحكم
    const actionsCell = document.createElement("td");

    const deleteBtn = document.createElement("button");

    deleteBtn.type = "button";
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "delete-button";

    deleteBtn.addEventListener("click", () => {
      deleteMonitor(monitor.id);
    });

    actionsCell.appendChild(deleteBtn);

    row.appendChild(actionsCell);

    // إضافة الصف الكامل للجدول
    monitorsBody.appendChild(row);
  });
}


async function loadMonitors() {
  try {
    const response = await fetch("/api/monitors");
    if (!response.ok) {
      throw new Error("Failed to load monitors");
    }

    const monitors = await response.json();
    totalMonitors.textContent = monitors.length;
    renderMonitors(monitors);
  } catch (error) {
    console.error(error.message);
  }
}

const addMonitorBtn = document.getElementById("add-monitor-btn");

const monitorDialog = document.getElementById("monitor-dialog");

const cancelMonitorBtn = document.getElementById("cancel-monitor-btn");

const monitorForm = document.getElementById("monitor-form");

const formError = document.getElementById("form-error");

addMonitorBtn.addEventListener("click", () => {
  formError.textContent = "";
  monitorDialog.showModal();
});

cancelMonitorBtn.addEventListener("click", () => {
  monitorDialog.close();
});

monitorForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  formError.textContent = "";

  const submitBtn = monitorForm.querySelector('button[type="submit"]');

  const formData = new FormData(monitorForm);

  const name = formData.get("name");
  const url = formData.get("url");

  const data = { name, url };

  submitBtn.disabled = true;

  try {
    const response = await fetch("/api/monitors", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(data),
    });

    const result = await response.json();

    // عرض الخطأ القادم من السيرفر
    if (!response.ok) {
      formError.textContent = result.error || "Failed to add monitor";

      return;
    }

    // تنظيف النموذج وإغلاق النافذة
    monitorForm.reset();
    monitorDialog.close();

    // تحديث بيانات الجدول
    await loadMonitors();
  } catch (error) {
    formError.textContent = "Unable to complete the request";

    console.error(error);
  } finally {
    submitBtn.disabled = false;
  }
});




async function deleteMonitor(id) {

    const confirmed = window.confirm(
        'Are you sure you want to delete this monitor and its history?'
    );

    if (!confirmed) {
        return;
    }

    try {

        const response = await fetch(
            `/api/monitors/${id}`,
            {
                method: 'DELETE'
            }
        );

        if (!response.ok) {
            throw new Error('Failed to delete monitor');
        }

        // تحديث الجدول والعداد بعد الحذف
        await loadMonitors();

    } catch (error) {

        alert('Unable to delete monitor');

        console.error(error);

    }

}









loadMonitors();


import { useState, useEffect } from "react";
import { Save, Eye, EyeOff } from "lucide-react";

function Settings() {

  const user = JSON.parse(localStorage.getItem("user"));
const isAdmin = user?.role === "admin";

 const [school, setSchool] = useState({
  name: "My School",
  email: "",
  phone: "",
  address: "",
  motto: "",
  logo: "",
});

const [uploadingLogo, setUploadingLogo] = useState(false);
const [logoMessage, setLogoMessage] = useState("");
const [logoError, setLogoError] = useState("");

  useEffect(() => {
  const fetchSchoolSettings = async () => {
    try {
      const response = await fetch(
        "http://192.168.100.19:5000/api/school-settings",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load school settings.");
      }

      setSchool(data);

    } catch (error) {
      console.error("School settings error:", error);
    }
  };

  if (isAdmin) {
    fetchSchoolSettings();
  }
}, [isAdmin]);

  const [message, setMessage] = useState("");

  const [profilePicture, setProfilePicture] = useState(
  user?.profile_picture || ""
);
const [uploadingPicture, setUploadingPicture] = useState(false);
const [pictureMessage, setPictureMessage] = useState("");
const [pictureError, setPictureError] = useState("");

  const [passwordData, setPasswordData] = useState({
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
});

const [passwordMessage, setPasswordMessage] = useState("");
const [passwordError, setPasswordError] = useState("");
const [passwordLoading, setPasswordLoading] = useState(false);
const [showPasswordForm, setShowPasswordForm] = useState(false);

const [showCurrentPassword, setShowCurrentPassword] = useState(false);
const [showNewPassword, setShowNewPassword] = useState(false);
const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Handle form inputs
  function handleChange(e) {
    setSchool({
      ...school,
      [e.target.name]: e.target.value,
    });
  }

  function handlePasswordChange(e) {
  setPasswordData({
    ...passwordData,
    [e.target.name]: e.target.value,
  });
}

async function handleProfilePictureUpload(e) {
  const file = e.target.files[0];

  if (!file) return;

  setPictureMessage("");
  setPictureError("");

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    setPictureError("Please select a JPG, PNG, or WEBP image.");
    e.target.value = "";
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    setPictureError("Image must not exceed 2 MB.");
    e.target.value = "";
    return;
  }

  try {
    setUploadingPicture(true);

    const formData = new FormData();
    formData.append("profilePicture", file);

    const response = await fetch(
      "http://192.168.100.19:5000/api/auth/profile-picture",
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: formData,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not upload picture.");
    }

    setProfilePicture(data.user.profile_picture);

    localStorage.setItem("user", JSON.stringify(data.user));

    setPictureMessage("Profile picture updated successfully!");

    window.dispatchEvent(new Event("profileUpdated"));

  } catch (error) {
    setPictureError(error.message);
  } finally {
    setUploadingPicture(false);
    e.target.value = "";
  }
}

async function handleRemoveProfilePicture() {
  setPictureMessage("");
  setPictureError("");

  try {
    setUploadingPicture(true);

    const response = await fetch(
      "http://192.168.100.19:5000/api/auth/profile-picture",
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not remove picture.");
    }

    setProfilePicture("");
    localStorage.setItem("user", JSON.stringify(data.user));

    setPictureMessage(data.message);
    window.dispatchEvent(new Event("profileUpdated"));

  } catch (error) {
    setPictureError(error.message);
  } finally {
    setUploadingPicture(false);
  }
}

async function handleSchoolLogoUpload(e) {
  const file = e.target.files[0];

  if (!file) return;

  setLogoMessage("");
  setLogoError("");

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    setLogoError("Please select a JPG, PNG, or WEBP image.");
    e.target.value = "";
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    setLogoError("Logo must not exceed 2 MB.");
    e.target.value = "";
    return;
  }

  try {
    setUploadingLogo(true);

    const formData = new FormData();
    formData.append("schoolLogo", file);

    const response = await fetch(
      "http://192.168.100.19:5000/api/school-logo",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: formData,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not upload school logo.");
    }

    setSchool((prev) => ({
      ...prev,
      logo: data.logo,
    }));

    setLogoMessage(data.message);
    window.dispatchEvent(new Event("schoolSettingsUpdated"));

  } catch (error) {
    setLogoError(error.message);
  } finally {
    setUploadingLogo(false);
    e.target.value = "";
  }
}

async function handleRemoveSchoolLogo() {
  setLogoMessage("");
  setLogoError("");

  try {
    setUploadingLogo(true);

    const response = await fetch(
      "http://192.168.100.19:5000/api/school-logo",
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not remove school logo.");
    }

    setSchool((prev) => ({
      ...prev,
      logo: "",
    }));

    setLogoMessage(data.message);
    window.dispatchEvent(new Event("schoolSettingsUpdated"));

  } catch (error) {
    setLogoError(error.message);
  } finally {
    setUploadingLogo(false);
  }
}

async function handlePasswordSubmit(e) {
  e.preventDefault();

  setPasswordMessage("");
  setPasswordError("");

  if (passwordData.newPassword !== passwordData.confirmPassword) {
    setPasswordError("New passwords do not match.");
    return;
  }

  if (passwordData.newPassword.length < 8) {
    setPasswordError("New password must be at least 8 characters.");
    return;
  }

  try {
    setPasswordLoading(true);

    const response = await fetch(
      "http://192.168.100.19:5000/api/auth/change-password",
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not change password.");
    }

    localStorage.setItem("token", data.token);

    setPasswordMessage(data.message);

    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

    setShowPasswordForm(false);

  } catch (error) {
    setPasswordError(error.message);
  } finally {
    setPasswordLoading(false);
  }
}

  // Save school information
 async function handleSubmit(e) {
  e.preventDefault();

  setMessage("");

  try {
    const response = await fetch(
      "http://192.168.100.19:5000/api/school-settings",
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(school),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not save school information.");
    }

    setMessage(data.message);

  } catch (error) {
    setMessage(error.message);
  }
}

  return (
    <div className="p-6">

      {/* Heading */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">
          Settings
        </h1>

        <p className="text-slate-500 text-sm mt-1">
         {isAdmin
  ? "Manage your school's information and account."
  : "Manage your account settings."}
        </p>
      </div>

      {/* Profile Picture */}
<div className="bg-white p-6 rounded-xl border border-slate-200 mb-6">

  <h2 className="text-lg font-bold text-slate-800 mb-4">
    Profile Picture
  </h2>

  <div className="flex items-center gap-5">

    {profilePicture ? (
      <img
        src={`http://192.168.100.19:5000${profilePicture}`}
        alt="Profile"
        className="w-20 h-20 rounded-full object-cover"
      />
    ) : (
      <div className="w-20 h-20 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-2xl font-bold">
        {user?.name?.charAt(0).toUpperCase()}
      </div>
    )}

    <div>
<label className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg cursor-pointer">
  {uploadingPicture ? "Uploading..." : "Choose Picture"}

  <input
    type="file"
    accept="image/jpeg,image/png,image/webp"
    onChange={handleProfilePictureUpload}
    disabled={uploadingPicture}
    className="hidden"
  />
</label>

{profilePicture && (
  <button
    type="button"
    onClick={handleRemoveProfilePicture}
    disabled={uploadingPicture}
    className="block text-red-600 text-sm mt-3 hover:text-red-700 disabled:opacity-50"
  >
    Remove Picture
  </button>
)}

      <p className="text-xs text-slate-500 mt-2">
        JPG, PNG, or WEBP. Maximum size: 2 MB.
      </p>
    </div>

  </div>

  {pictureMessage && (
    <p className="text-green-600 text-sm mt-3">{pictureMessage}</p>
  )}

  {pictureError && (
    <p className="text-red-600 text-sm mt-3">{pictureError}</p>
  )}

</div>

     {isAdmin && (
  // School Information section
      <div className="bg-white p-6 rounded-xl border border-slate-200">

        <h2 className="text-lg font-bold text-slate-800 mb-5">
          School Information
        </h2>

        {/* School Logo */}
<div className="mb-6">
  <label className="block text-sm font-medium text-slate-700 mb-3">
    School Logo
  </label>

  <div className="flex items-center gap-5">
    {school.logo ? (
      <img
        src={`http://192.168.100.19:5000${school.logo}`}
        alt="School Logo"
        className="w-20 h-20 rounded-lg object-contain border border-slate-200 p-2"
      />
    ) : (
      <div className="w-20 h-20 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 text-sm">
        No Logo
      </div>
    )}

    <div>
      <label className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg cursor-pointer">
        {uploadingLogo ? "Uploading..." : "Choose Logo"}

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleSchoolLogoUpload}
          disabled={uploadingLogo}
          className="hidden"
        />
      </label>

      {school.logo && (
  <button
    type="button"
    onClick={handleRemoveSchoolLogo}
    disabled={uploadingLogo}
    className="block text-red-600 text-sm mt-3 hover:text-red-700 disabled:opacity-50"
  >
    Remove Logo
  </button>
)}

      <p className="text-xs text-slate-500 mt-2">
        JPG, PNG, or WEBP. Maximum size: 2 MB.
      </p>
    </div>
  </div>

  {logoMessage && (
    <p className="text-green-600 text-sm mt-3">{logoMessage}</p>
  )}

  {logoError && (
    <p className="text-red-600 text-sm mt-3">{logoError}</p>
  )}
</div>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* School Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              School Name
            </label>

            <input
              type="text"
              name="name"
              value={school.name}
              onChange={handleChange}
              required
              placeholder="Enter school name"
              className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
            />
          </div>
          

          {/* Email and Phone */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={school.email}
                onChange={handleChange}
                placeholder="Enter school email"
                className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Phone Number
              </label>

              <input
                type="tel"
                name="phone"
                value={school.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
                className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
              />
            </div>

          </div>

          {/* School Address */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              School Address
            </label>

            <input
              type="text"
              name="address"
              value={school.address}
              onChange={handleChange}
              placeholder="Enter school address"
              className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
            />
          </div>

          {/* School Motto */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              School Motto
            </label>

            <textarea
              name="motto"
              value={school.motto}
              onChange={handleChange}
              rows="3"
              placeholder="Enter school motto"
              className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
            />
          </div>

          {/* Success Message */}
          {message && (
            <p className="text-green-600 text-sm">
              {message}
            </p>
          )}

          {/* Save Button */}
          <button
            type="submit"
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg"
          >
            <Save size={18} />
            Save Changes
          </button>

        </form>
      </div>
      )}

      {/* Change Password */}
<div className="bg-white p-6 rounded-xl border border-slate-200 mt-6">

  <h2 className="text-lg font-bold text-slate-800 mb-2">
    Change Password
  </h2>

  <p className="text-sm text-slate-500 mb-5">
    Update your account password.
  </p>

  <button
  type="button"
  onClick={() => setShowPasswordForm(!showPasswordForm)}
  className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg mb-5"
>
  {showPasswordForm ? "Cancel" : "Change Password"}
</button>

  {showPasswordForm && (
  
  <form onSubmit={handlePasswordSubmit} className="space-y-4">

    <div className="flex items-center border border-slate-300 rounded-lg px-3">
  <input
    type={showCurrentPassword ? "text" : "password"}
    name="currentPassword"
    value={passwordData.currentPassword}
    onChange={handlePasswordChange}
    required
    className="w-full p-3 outline-none"
    placeholder="Enter current password"
  />

  <button
    type="button"
    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
    className="text-slate-400 hover:text-slate-600"
    title={showCurrentPassword ? "Hide password" : "Show password"}
  >
    {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
  </button>
</div>

    <div>
      <label className="block text-sm font-medium text-slate-700 mb-2">
        New Password
      </label>

 <div className="flex items-center border border-slate-300 rounded-lg px-3">
      <input
       type={showNewPassword ? "text" : "password"}
        name="newPassword"
        value={passwordData.newPassword}
        onChange={handlePasswordChange}
        required
        minLength="8"
        className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
        placeholder="Enter new password"
      />

 <button
  type="button"
  onClick={() => setShowNewPassword(!showNewPassword)}
  className="text-slate-400 hover:text-slate-600"
  title={showNewPassword ? "Hide password" : "Show password"}
>
  {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
</button>

</div>

    </div>

   <div>
      <label className="block text-sm font-medium text-slate-700 mb-2">
        Confirm New Password
      </label>

 <div className="flex items-center border border-slate-300 rounded-lg px-3">
      <input
      type={showConfirmPassword ? "text" : "password"}
        name="confirmPassword"
        value={passwordData.confirmPassword}
        onChange={handlePasswordChange}
        required
        minLength="8"
        className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
        placeholder="Confirm new password"
      />

 <button
  type="button"
  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
  className="text-slate-400 hover:text-slate-600"
  title={showConfirmPassword ? "Hide password" : "Show password"}
>
  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
</button>
</div>

    </div>

    {passwordError && (
      <p className="text-red-600 text-sm">{passwordError}</p>
    )}

    <button
      type="submit"
   disabled={passwordLoading || !passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword}
      className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-3 rounded-lg"
    >
      {passwordLoading ? "Updating..." : "Update Password"}
    </button>

  </form>
)}

{passwordMessage && (
  <p className="text-green-600 text-sm mt-4">
    {passwordMessage}
  </p>
)}

</div>

    </div>
  );
}

export default Settings;

import { useState } from "react";
import { COURSES, EMPTY_STUDENT, YEARS } from "../data/studentOptions.js";
import { hasErrors, normalizeDraft, validateStudent } from "../utils/studentValidation.js";

function Field({ name, label, error, hint, children }) {
  const inputId = `field-${name}`;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ");
  return (
    <div className={error ? "field field-invalid" : "field"}>
      <label htmlFor={inputId}>{label}</label>
      {children({
        id: inputId,
        name,
        "aria-invalid": error ? "true" : undefined,
        "aria-describedby": describedBy || undefined,
      })}
      {hint && !error && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Create / edit form. Owns temporary field values and field errors only;
 * the saved list is owned by App.
 */
export default function StudentForm({ initialStudent, existingStudents, onSave, onCancel, isEditing }) {
  const [formData, setFormData] = useState(() =>
    initialStudent
      ? {
          studentId: initialStudent.studentId,
          fullName: initialStudent.fullName,
          email: initialStudent.email,
          phone: initialStudent.phone ?? "",
          course: initialStudent.course ?? "",
          year: initialStudent.year ?? "",
        }
      : { ...EMPTY_STUDENT }
  );
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const draft = normalizeDraft(formData);
    const found = validateStudent(draft, existingStudents, initialStudent?.id ?? null);
    setErrors(found);
    if (hasErrors(found)) {
      const firstInvalid = Object.keys(found)[0];
      document.getElementById(`field-${firstInvalid}`)?.focus();
      return;
    }
    onSave(draft);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="student-form">
      <div className="form-grid">
        <Field name="studentId" label="Student ID" error={errors.studentId}>
          {(p) => (
            <input {...p} type="text" className="input" value={formData.studentId} onChange={handleChange} autoComplete="off" maxLength={20} />
          )}
        </Field>

        <Field name="fullName" label="Full name" error={errors.fullName}>
          {(p) => (
            <input {...p} type="text" className="input" value={formData.fullName} onChange={handleChange} autoComplete="off" />
          )}
        </Field>

        <Field name="email" label="Email" error={errors.email}>
          {(p) => (
            <input {...p} type="email" className="input" value={formData.email} onChange={handleChange} autoComplete="off" />
          )}
        </Field>

        <Field name="phone" label="Phone" error={errors.phone} hint="10 to 15 digits. A leading + is allowed.">
          {(p) => (
            <input {...p} type="tel" className="input" value={formData.phone} onChange={handleChange} autoComplete="off" />
          )}
        </Field>

        <Field name="course" label="Course or program" error={errors.course} hint="Pick a suggestion or type your own.">
          {(p) => (
            <>
              <input {...p} type="text" className="input" list="course-options" value={formData.course} onChange={handleChange} autoComplete="off" />
              <datalist id="course-options">
                {COURSES.map((course) => (
                  <option key={course} value={course} />
                ))}
              </datalist>
            </>
          )}
        </Field>

        <Field name="year" label="Year of study" error={errors.year}>
          {(p) => (
            <select {...p} className="input" value={formData.year} onChange={handleChange}>
              <option value="">Select year</option>
              {YEARS.map((year) => (
                <option key={year} value={year}>
                  Year {year}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {isEditing ? "Save changes" : "Save student"}
        </button>
      </div>
    </form>
  );
}

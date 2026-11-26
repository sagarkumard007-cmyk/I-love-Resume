const resumeForm = document.querySelector("#resumeForm");
const resumeTemplates = {
    professional: "Professional",
    classic: "Classic",
    minimal: "Minimal",
    creative: "Creative",
    compact: "Compact"
};

function getSelectedTemplate() {
    const requestedTemplate = new URLSearchParams(window.location.search).get("template");
    if (Object.prototype.hasOwnProperty.call(resumeTemplates, requestedTemplate)) {
        try {
            localStorage.setItem("resumeTemplate", requestedTemplate);
        } catch (error) {
            console.error("Could not save resume template:", error);
        }
        return requestedTemplate;
    }

    try {
        const savedTemplate = localStorage.getItem("resumeTemplate");
        return Object.prototype.hasOwnProperty.call(resumeTemplates, savedTemplate)
            ? savedTemplate
            : "professional";
    } catch (error) {
        console.error("Could not read resume template:", error);
        return "professional";
    }
}

const selectedTemplate = getSelectedTemplate();

document.querySelectorAll(".choose-button").forEach(link => {
    link.addEventListener("click", () => {
        const template = new URL(link.href).searchParams.get("template");
        if (Object.prototype.hasOwnProperty.call(resumeTemplates, template)) {
            try {
                localStorage.setItem("resumeTemplate", template);
            } catch (error) {
                console.error("Could not save resume template:", error);
            }
        }
    });
});

const selectedTemplateName = document.getElementById("selectedTemplateName");
if (selectedTemplateName) {
    selectedTemplateName.textContent = resumeTemplates[selectedTemplate];
}

function fieldValue(name) {
    const field = document.querySelector(`[name="${name}"]`);
    return field ? field.value.trim() : "";
}

function fieldValues(name) {
    return Array.from(document.querySelectorAll(`[name="${name}"]`), field => field.value.trim());
}

function getCheckedValues(name) {
    return Array.from(document.querySelectorAll(`[name="${name}"]`), field => field.checked);
}

function resizeProfilePhoto(file) {
    if (!file.type.startsWith("image/")) {
        return Promise.reject(new Error("Please choose an image file for your profile photo."));
    }
    if (file.size > 8 * 1024 * 1024) {
        return Promise.reject(new Error("Profile photo must be smaller than 8 MB."));
    }

    return new Promise((resolve, reject) => {
        const image = new Image();
        const objectUrl = URL.createObjectURL(file);
        image.onload = () => {
            try {
                const scale = Math.min(1, 640 / Math.max(image.naturalWidth, image.naturalHeight));
                const canvas = document.createElement("canvas");
                canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
                canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
                const context = canvas.getContext("2d");
                if (!context) throw new Error("The selected photo could not be processed.");
                context.drawImage(image, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL("image/jpeg", 0.82));
            } catch (error) {
                reject(new Error("The selected photo could not be processed. Please choose another image."));
            } finally {
                URL.revokeObjectURL(objectUrl);
            }
        };
        image.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error("The selected photo could not be opened. Please choose another image."));
        };
        image.src = objectUrl;
    });
}

function getResumeDetails(profilePhoto) {
    if (!resumeForm) return null;

    const details = {
        template: selectedTemplate,
        personal: {
            firstName: fieldValue("firstName"),
            lastName: fieldValue("lastName"),
            email: fieldValue("email"),
            phone: fieldValue("phone"),
            city: fieldValue("city"),
            state: fieldValue("state"),
            country: fieldValue("country"),
            postalCode: fieldValue("postalCode"),
            professionalTitle: fieldValue("jobTitle"),
            linkedin: fieldValue("linkedin"),
            portfolio: fieldValue("portfolio"),
            otherLink: fieldValue("otherLink"),
            photo: profilePhoto || ""
        },
        summary: fieldValue("summary"),
        experiences: fieldValues("jobTitle[]").map((jobTitle, index) => ({
            jobTitle,
            employer: fieldValues("employer[]")[index] || "",
            location: fieldValues("experienceLocation[]")[index] || "",
            employmentType: fieldValues("employmentType[]")[index] || "",
            startDate: fieldValues("experienceStart[]")[index] || "",
            endDate: fieldValues("experienceEnd[]")[index] || "",
            currentJob: getCheckedValues("currentJob[]")[index] || false,
            description: fieldValues("experienceDescription[]")[index] || ""
        })),
        education: fieldValues("degree[]").map((degree, index) => ({
            degree,
            school: fieldValues("school[]")[index] || "",
            field: fieldValues("studyField[]")[index] || "",
            location: fieldValues("educationLocation[]")[index] || "",
            startYear: fieldValues("educationStart[]")[index] || "",
            endYear: fieldValues("educationEnd[]")[index] || "",
            description: fieldValues("educationDescription[]")[index] || ""
        })),
        skills: fieldValue("skills"),
        languages: fieldValue("languages"),
        interests: fieldValue("interests"),
        awards: fieldValue("awards"),
        projects: fieldValues("projectName[]").map((name, index) => ({
            name,
            link: fieldValues("projectLink[]")[index] || "",
            description: fieldValues("projectDescription[]")[index] || ""
        })),
        certifications: fieldValues("certName[]").map((name, index) => ({
            name,
            issuer: fieldValues("certIssuer[]")[index] || "",
            date: fieldValues("certDate[]")[index] || "",
            link: fieldValues("certLink[]")[index] || ""
        })),
        volunteering: fieldValues("volunteerRole[]").map((role, index) => ({
            role,
            organization: fieldValues("volunteerOrganization[]")[index] || "",
            startDate: fieldValues("volunteerStart[]")[index] || "",
            endDate: fieldValues("volunteerEnd[]")[index] || "",
            description: fieldValues("volunteerDescription[]")[index] || ""
        }))
    };

    try {
        localStorage.setItem("resumeDetails", JSON.stringify(details));
    } catch (error) {
        console.error("Could not save resume details:", error);
        throw new Error("Resume details could not be saved in this browser. Try a smaller photo or clear some browser storage.");
    }
    return details;
}

if (resumeForm) {
    const repeatConfig = {
        experience: { list: "experienceList", card: ".experience-card" },
        education: { list: "educationList", card: ".education-card" },
        project: { list: "projectList", card: ".project-card" },
        certification: { list: "certificationList", card: ".certification-card" },
        volunteer: { list: "volunteerList", card: ".volunteer-card" }
    };

    try {
        const savedDetails = JSON.parse(localStorage.getItem("resumeDetails"));
        if (savedDetails) {
            const personalFields = {
                firstName: savedDetails.personal?.firstName,
                lastName: savedDetails.personal?.lastName,
                email: savedDetails.personal?.email,
                phone: savedDetails.personal?.phone,
                city: savedDetails.personal?.city,
                state: savedDetails.personal?.state,
                country: savedDetails.personal?.country,
                postalCode: savedDetails.personal?.postalCode,
                jobTitle: savedDetails.personal?.professionalTitle,
                linkedin: savedDetails.personal?.linkedin,
                portfolio: savedDetails.personal?.portfolio,
                otherLink: savedDetails.personal?.otherLink,
                summary: savedDetails.summary,
                skills: savedDetails.skills,
                languages: savedDetails.languages,
                interests: savedDetails.interests,
                awards: savedDetails.awards
            };
            Object.entries(personalFields).forEach(([name, value]) => {
                const field = resumeForm.querySelector(`[name="${name}"]`);
                if (field) field.value = value || "";
            });

            const repeatGroups = [
                { key: "experiences", list: "experienceList", card: ".experience-card", fields: [["jobTitle[]", "jobTitle"], ["employer[]", "employer"], ["experienceLocation[]", "location"], ["employmentType[]", "employmentType"], ["experienceStart[]", "startDate"], ["experienceEnd[]", "endDate"], ["experienceDescription[]", "description"]], checkbox: ["currentJob[]", "currentJob"] },
                { key: "education", list: "educationList", card: ".education-card", fields: [["degree[]", "degree"], ["school[]", "school"], ["studyField[]", "field"], ["educationLocation[]", "location"], ["educationStart[]", "startYear"], ["educationEnd[]", "endYear"], ["educationDescription[]", "description"]] },
                { key: "projects", list: "projectList", card: ".project-card", fields: [["projectName[]", "name"], ["projectLink[]", "link"], ["projectDescription[]", "description"]] },
                { key: "certifications", list: "certificationList", card: ".certification-card", fields: [["certName[]", "name"], ["certIssuer[]", "issuer"], ["certDate[]", "date"], ["certLink[]", "link"]] },
                { key: "volunteering", list: "volunteerList", card: ".volunteer-card", fields: [["volunteerRole[]", "role"], ["volunteerOrganization[]", "organization"], ["volunteerStart[]", "startDate"], ["volunteerEnd[]", "endDate"], ["volunteerDescription[]", "description"]] }
            ];

            repeatGroups.forEach(group => {
                const values = savedDetails[group.key];
                if (!Array.isArray(values) || !values.length) return;
                const list = document.getElementById(group.list);
                const original = list.querySelector(group.card);
                values.forEach((item, index) => {
                    const card = index === 0 ? original : original.cloneNode(true);
                    if (index > 0) list.appendChild(card);
                    group.fields.forEach(([name, key]) => {
                        const field = card.querySelector(`[name="${name}"]`);
                        if (field) field.value = item[key] || "";
                    });
                    if (group.checkbox) {
                        const checkbox = card.querySelector(`[name="${group.checkbox[0]}"]`);
                        if (checkbox) checkbox.checked = !!item[group.checkbox[1]];
                    }
                    if (index > 0) {
                        const removeButton = document.createElement("button");
                        removeButton.type = "button";
                        removeButton.className = "remove-button";
                        removeButton.textContent = "Remove";
                        card.insertBefore(removeButton, card.firstChild);
                    }
                });
            });

            const photoPreview = document.getElementById("photoPreview");
            const photoPlaceholder = document.getElementById("photoPlaceholder");
            if (savedDetails.personal?.photo && photoPreview) {
                photoPreview.src = savedDetails.personal.photo;
                photoPreview.hidden = false;
                if (photoPlaceholder) photoPlaceholder.hidden = true;
            }
        }
    } catch (error) {
        console.error("Could not restore resume details:", error);
    }

    document.querySelectorAll("[data-add]").forEach(button => {
        button.addEventListener("click", () => {
            const type = button.dataset.add;
            const config = repeatConfig[type];
            const list = document.getElementById(config.list);
            const original = list.querySelector(config.card);
            const clone = original.cloneNode(true);

            clone.querySelectorAll("input, textarea, select").forEach(field => {
                if (field.type === "checkbox") field.checked = false;
                else field.value = "";
            });

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.className = "remove-button";
            removeButton.textContent = "Remove";
            clone.insertBefore(removeButton, clone.firstChild);
            list.appendChild(clone);
        });
    });

    document.addEventListener("click", event => {
        if (!event.target.classList.contains("remove-button")) return;
        event.target.closest(".repeat-card").remove();
    });

    const photoInput = resumeForm.querySelector('[name="profilePhoto"]');
    if (photoInput) {
        let photoPreviewUrl = "";
        photoInput.addEventListener("change", () => {
            const file = photoInput.files[0];
            const preview = document.getElementById("photoPreview");
            const placeholder = document.getElementById("photoPlaceholder");
            if (!file || !preview) return;
            if (!file.type.startsWith("image/")) {
                photoInput.setCustomValidity("Please select an image file.");
                photoInput.reportValidity();
                photoInput.value = "";
                return;
            }
            photoInput.setCustomValidity("");
            if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
            photoPreviewUrl = URL.createObjectURL(file);
            preview.src = photoPreviewUrl;
            preview.hidden = false;
            if (placeholder) placeholder.hidden = true;
        });
    }

    resumeForm.addEventListener("submit", async event => {
        event.preventDefault();
        const status = document.getElementById("formStatus");
        const submitButton = resumeForm.querySelector('[type="submit"]');
        submitButton.disabled = true;
        status.textContent = "Preparing your resume...";
        try {
            const savedDetails = JSON.parse(localStorage.getItem("resumeDetails") || "{}");
            const photoInput = resumeForm.querySelector('[name="profilePhoto"]');
            const photo = photoInput.files[0]
                ? await resizeProfilePhoto(photoInput.files[0])
                : savedDetails.personal?.photo || "";
            getResumeDetails(photo);
            window.location.href = "resume-preview.html";
        } catch (error) {
            console.error("Could not generate resume:", error);
            status.textContent = error.message || "Could not generate your resume. Please try again.";
            submitButton.disabled = false;
        }
    });

    document.querySelectorAll('a[href="templates.html"]').forEach(link => {
        link.addEventListener("click", async event => {
            event.preventDefault();
            const status = document.getElementById("formStatus");
            status.textContent = "Saving your details before changing templates...";
            try {
                const savedDetails = JSON.parse(localStorage.getItem("resumeDetails") || "{}");
                const photo = photoInput.files[0]
                    ? await resizeProfilePhoto(photoInput.files[0])
                    : savedDetails.personal?.photo || "";
                getResumeDetails(photo);
                window.location.href = link.href;
            } catch (error) {
                console.error("Could not save resume details before changing templates:", error);
                status.textContent = error.message || "Could not save your details. Please try again.";
            }
        });
    });
}

function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[character]));
}

function formatDate(value, includeDay = false) {
    if (!value) return "";
    if (/^\d{4}$/.test(value)) return value;
    const parts = value.split("-");
    if (parts.length < 2) return value;
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, includeDay ? Number(parts[2] || 1) : 1);
    return date.toLocaleDateString("en-US", includeDay
        ? { year: "numeric", month: "short", day: "numeric" }
        : { year: "numeric", month: "short" });
}

function safeLink(value) {
    if (!/^https?:\/\//i.test(value || "")) return "";
    return escapeHtml(value);
}

function renderResume(details) {
    if (!details) return;
    const personal = details.personal || {};
    const fullName = [personal.firstName, personal.lastName].filter(Boolean).join(" ") || "Your Name";
    const initialText = [personal.firstName, personal.lastName]
        .filter(Boolean).map(part => part.charAt(0).toUpperCase()).join("") || "YN";
    const profilePhoto = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(personal.photo || "")
        ? `<img src="${personal.photo}" alt="">`
        : "";

    const location = [personal.city, personal.state, personal.country].filter(Boolean).join(", ");
    const address = [location, personal.postalCode].filter(Boolean).join(" ");

    const experiences = (details.experiences || []).filter(item =>
        item.jobTitle || item.employer || item.description);
    const education = (details.education || []).filter(item =>
        item.degree || item.school || item.field);
    const projects = (details.projects || []).filter(item =>
        item.name || item.description);
    const certifications = (details.certifications || []).filter(item =>
        item.name || item.issuer);
    const volunteering = (details.volunteering || []).filter(item =>
        item.role || item.organization || item.description);
    const skills = (details.skills || "").split(",").map(skill => skill.trim()).filter(Boolean);
    const languages = (details.languages || "").split(/[,;\n]/).map(value => value.trim()).filter(Boolean);
    const interests = (details.interests || "").split(/[,;\n]/).map(value => value.trim()).filter(Boolean);
    const awards = (details.awards || "").split(/\n+/).map(value => value.trim()).filter(Boolean);

    const experienceHtml = experiences.map(item => {
        const endDate = item.currentJob ? "Present" : formatDate(item.endDate);
        const date = [formatDate(item.startDate), endDate].filter(Boolean).join(" - ");
        const subtitle = [item.employer, item.location, item.employmentType].filter(Boolean).join(" | ");
        return `
            <article class="entry">
                <div class="entry-top">
                    <div class="entry-title">${escapeHtml(item.jobTitle)}</div>
                    ${date ? `<div class="entry-date">${escapeHtml(date)}</div>` : ""}
                </div>
                ${subtitle ? `<div class="entry-subtitle">${escapeHtml(subtitle)}</div>` : ""}
                ${item.description ? `<p class="entry-description">${escapeHtml(item.description)}</p>` : ""}
            </article>`;
    }).join("");

    const educationHtml = education.map(item => {
        const date = [item.startYear, item.endYear].filter(Boolean).join(" - ");
        const subtitle = [item.field, item.location].filter(Boolean).join(" | ");
        return `
            <article class="entry">
                <div class="entry-top">
                    <div class="entry-title">${escapeHtml(item.degree)}</div>
                    ${date ? `<div class="entry-date">${escapeHtml(date)}</div>` : ""}
                </div>
                ${item.school ? `<div class="entry-subtitle">${escapeHtml(item.school)}</div>` : ""}
                ${subtitle ? `<p class="entry-description">${escapeHtml(subtitle)}</p>` : ""}
                ${item.description ? `<p class="entry-description">${escapeHtml(item.description)}</p>` : ""}
            </article>`;
    }).join("");

    const projectHtml = projects.map(item => `
        <article class="entry">
            <div class="entry-title">${escapeHtml(item.name)}</div>
            ${item.link ? `<div class="entry-subtitle"><a href="${safeLink(item.link)}" target="_blank" rel="noopener">${escapeHtml(item.link)}</a></div>` : ""}
            ${item.description ? `<p class="entry-description">${escapeHtml(item.description)}</p>` : ""}
        </article>`).join("");

    const certificationHtml = certifications.map(item => `
        <article class="entry">
            <div class="entry-title">${escapeHtml(item.name)}</div>
            ${item.issuer ? `<div class="entry-subtitle">${escapeHtml(item.issuer)}</div>` : ""}
            ${item.date ? `<p class="entry-description">${escapeHtml(formatDate(item.date))}</p>` : ""}
            ${item.link ? `<p class="entry-description"><a href="${safeLink(item.link)}" target="_blank" rel="noopener">${escapeHtml(item.link)}</a></p>` : ""}
        </article>`).join("");

    const volunteerHtml = volunteering.map(item => {
        const date = [formatDate(item.startDate), formatDate(item.endDate)].filter(Boolean).join(" - ");
        return `
            <article class="entry">
                <div class="entry-top">
                    <div class="entry-title">${escapeHtml(item.role)}</div>
                    ${date ? `<div class="entry-date">${escapeHtml(date)}</div>` : ""}
                </div>
                ${item.organization ? `<div class="entry-subtitle">${escapeHtml(item.organization)}</div>` : ""}
                ${item.description ? `<p class="entry-description">${escapeHtml(item.description)}</p>` : ""}
            </article>`;
    }).join("");

    const contactItems = [
        personal.email && { label: "Email", value: personal.email, href: escapeHtml(`mailto:${personal.email}`) },
        personal.phone && { label: "Phone", value: personal.phone, href: escapeHtml(`tel:${personal.phone.replace(/[^\d+]/g, "")}`) },
        address && { label: "Location", value: address },
        personal.linkedin && { label: "LinkedIn", value: personal.linkedin, href: safeLink(personal.linkedin) },
        personal.portfolio && { label: "Portfolio", value: personal.portfolio, href: safeLink(personal.portfolio) },
        personal.otherLink && { label: "Other", value: personal.otherLink, href: safeLink(personal.otherLink) }
    ].filter(item => item && (!item.href || item.href !== ""));

    document.getElementById("resumeContent").innerHTML = `
        <div class="resume-layout template-${escapeHtml(resumeTemplates[details.template] ? details.template : "professional")}">
            <aside class="resume-sidebar">
                <div class="avatar">${profilePhoto || escapeHtml(initialText)}</div>
                <h1>${escapeHtml(fullName)}</h1>
                ${personal.professionalTitle ? `<div class="role">${escapeHtml(personal.professionalTitle)}</div>` : ""}
                <section class="side-section">
                    <h2>Contact</h2>
                    ${contactItems.map(item => `<p><span>${escapeHtml(item.label)}</span>${item.href ? `<a href="${item.href}">${escapeHtml(item.value)}</a>` : escapeHtml(item.value)}</p>`).join("")}
                </section>
                ${skills.length ? `
                <section class="side-section">
                    <h2>Skills</h2>
                    <div class="skill-list">${skills.map(skill => `<span class="skill-chip">${escapeHtml(skill)}</span>`).join("")}</div>
                </section>` : ""}
                ${languages.length ? `<section class="side-section"><h2>Languages</h2>${languages.map(language => `<p>${escapeHtml(language)}</p>`).join("")}</section>` : ""}
                ${interests.length ? `<section class="side-section"><h2>Interests</h2>${interests.map(interest => `<p>${escapeHtml(interest)}</p>`).join("")}</section>` : ""}
            </aside>
            <div class="resume-main">
                ${details.summary ? `<p class="summary">${escapeHtml(details.summary)}</p>` : ""}
                ${experiences.length ? `<section class="resume-section"><h2>Work Experience</h2>${experienceHtml}</section>` : ""}
                ${education.length ? `<section class="resume-section"><h2>Education</h2>${educationHtml}</section>` : ""}
                ${projects.length ? `<section class="resume-section"><h2>Projects</h2>${projectHtml}</section>` : ""}
                ${certifications.length ? `<section class="resume-section"><h2>Certifications</h2>${certificationHtml}</section>` : ""}
                ${awards.length ? `<section class="resume-section"><h2>Awards & Achievements</h2><ul class="award-list">${awards.map(award => `<li>${escapeHtml(award)}</li>`).join("")}</ul></section>` : ""}
                ${volunteering.length ? `<section class="resume-section"><h2>Volunteering</h2>${volunteerHtml}</section>` : ""}
            </div>
        </div>`;
}

const resumeContent = document.getElementById("resumeContent");
if (resumeContent) {
    let details = null;
    try {
        details = JSON.parse(localStorage.getItem("resumeDetails"));
    } catch (error) {
        console.error("Could not read resume details:", error);
    }

    if (details) {
        const template = new URLSearchParams(window.location.search).get("template");
        if (Object.prototype.hasOwnProperty.call(resumeTemplates, template)) {
            details.template = template;
        } else if (!Object.prototype.hasOwnProperty.call(resumeTemplates, details.template)) {
            details.template = selectedTemplate;
        }
        renderResume(details);
    }

    const printButton = document.getElementById("printResume");
    if (printButton) {
        printButton.addEventListener("click", () => window.print());
    }
}
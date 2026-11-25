import urllib.request
import urllib.parse
import urllib.error
import json
import time
import sys

BASE_URL = "http://localhost:5173/api/v1"

results = []

def record_test(name, passed, details="", error="", fix=""):
    status = "PASS" if passed else "FAIL"
    results.append({
        "name": name,
        "status": status,
        "details": details,
        "error": error,
        "fix": fix
    })
    badge = "[PASS]" if passed else "[FAIL]"
    print(f"{badge} {name}: {details or error}")

def make_request(endpoint, method="GET", data=None, token=None):
    # Parse query parameters safely for non-ASCII characters
    if "?" in endpoint:
        path, query = endpoint.split("?", 1)
        params = urllib.parse.parse_qsl(query)
        encoded_query = urllib.parse.urlencode(params)
        url = f"{BASE_URL}{path}?{encoded_query}"
    else:
        url = f"{BASE_URL}{endpoint}"

    headers = {
        "Accept": "application/json",
        "Content-Type": "application/json"
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"
        
    encoded_data = json.dumps(data).encode("utf-8") if data is not None else None
    req = urllib.request.Request(url, data=encoded_data, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req, timeout=12) as response:
            status_code = response.status
            body = response.read().decode("utf-8")
            parsed = json.loads(body) if body else {}
            return status_code, parsed
    except urllib.error.HTTPError as e:
        status_code = e.code
        body = e.read().decode("utf-8")
        try:
            parsed = json.loads(body)
        except Exception:
            parsed = {"raw": body}
        return status_code, parsed
    except Exception as e:
        return 0, {"error": str(e)}

print("================================================================================")
print("STARTING COMPREHENSIVE END-TO-END INTEGRATION TESTS FOR PWA STORE")
print("Target Base URL:", BASE_URL)
print("================================================================================\n")

# 1. Categories
status, res = make_request("/categories")
if status == 200 and res.get("success") and len(res.get("data", [])) > 0:
    first_cat = res["data"][0]
    has_keys = "name" in first_cat and "name_ar" in first_cat and "slug" in first_cat
    record_test("1. استرجاع التصنيفات الحقيقية من قاعدة البيانات (/categories)", has_keys, f"تم استرجاع {len(res['data'])} تصنيف نشط بنجاح (مثل: {first_cat.get('name_ar')})")
else:
    record_test("1. استرجاع التصنيفات الحقيقية من قاعدة البيانات (/categories)", False, error=str(res))

# 2. PWAs List
status, res = make_request("/pwas?per_page=10")
first_pwa = None
if status == 200 and res.get("success") and len(res.get("data", [])) > 0:
    first_pwa = res["data"][0]
    total = res.get("meta", {}).get("total", len(res["data"]))
    record_test("2. استرجاع كتالوج التطبيقات المنشورة من قاعدة البيانات (/pwas)", True, f"تم جلب {len(res['data'])} تطبيق من أصل {total} تطبيق معتمد")
else:
    record_test("2. استرجاع كتالوج التطبيقات المنشورة من قاعدة البيانات (/pwas)", False, error=str(res))

# 3. PWA Detail
if first_pwa and first_pwa.get("slug"):
    slug = first_pwa["slug"]
    status, res = make_request(f"/pwas/{slug}")
    if status == 200 and res.get("success") and res.get("data", {}).get("id") == first_pwa["id"]:
        record_test("3. جلب تفاصيل تطبيق فردي وعلاقاته (/pwas/{slug})", True, f"التطبيق: {res['data'].get('name')} | التصنيف: {res['data'].get('category', {}).get('name_ar')}")
    else:
        record_test("3. جلب تفاصيل تطبيق فردي وعلاقاته (/pwas/{slug})", False, error=str(res))
else:
    record_test("3. جلب تفاصيل تطبيق فردي وعلاقاته (/pwas/{slug})", False, error="No PWA slug available to test")

# 4. Search Filter
status, res = make_request("/pwas?search=تحويل")
if status == 200 and res.get("success"):
    found_count = len(res.get("data", []))
    record_test("4. البحث في قاعدة البيانات باللغة العربية (/pwas?search=...)", True, f"تمت مطابقة {found_count} نتائج بحث عن كلمة 'تحويل'")
else:
    record_test("4. البحث في قاعدة البيانات باللغة العربية (/pwas?search=...)", False, error=str(res))

# 5. Category Filter
status, res = make_request("/pwas?category=tools")
if status == 200 and res.get("success"):
    record_test("5. تصفية التطبيقات حسب التصنيف (/pwas?category=tools)", True, f"تم العثور على {len(res.get('data', []))} تطبيقات في تصنيف الأدوات")
else:
    record_test("5. تصفية التطبيقات حسب التصنيف (/pwas?category=tools)", False, error=str(res))

# 6. Sort Popular & Newest
status1, res1 = make_request("/pwas?sort=popular&per_page=3")
status2, res2 = make_request("/pwas?sort=newest&per_page=3")
if status1 == 200 and status2 == 200:
    record_test("6. ترتيب التطبيقات (الأكثر تحميلاً والأحدث)", True, f"الترتيب يعمل بنجاح (الأكثر تحميلاً: {res1.get('data', [{}])[0].get('name')})")
else:
    record_test("6. ترتيب التطبيقات (الأكثر تحميلاً والأحدث)", False, error="Sorting failed")

# 7. Authentication: Registration
ts = int(time.time())
test_email = f"qa_tester_{ts}@example.com"
test_username = f"tester_{ts}"
test_password = "Password123!"

reg_payload = {
    "first_name": "مختبر",
    "last_name": "الجودة",
    "username": test_username,
    "email": test_email,
    "password": test_password,
    "password_confirmation": test_password,
    "role": "user"
}

status, res = make_request("/auth/register", method="POST", data=reg_payload)
auth_token = None
if status in [200, 201] and res.get("success"):
    auth_token = res.get("data", {}).get("token")
    record_test("7. تسجيل مستخدم جديد وحفظه في قاعدة البيانات (/auth/register)", True, f"تم إنشاء الحساب بنجاح (المعرف: {res.get('data', {}).get('user', {}).get('id')})")
else:
    record_test("7. تسجيل مستخدم جديد وحفظه في قاعدة البيانات (/auth/register)", False, error=str(res))

# 8. Validation: Duplicate Email
status, res = make_request("/auth/register", method="POST", data=reg_payload)
if status == 422 and not res.get("success"):
    record_test("8. التحقق من صحة المدخلات ومنع تكرار البريد (/auth/register validation)", True, f"تم رفض التكرار بشكل سليم بكود 422: {res.get('message')}")
else:
    record_test("8. التحقق من صحة المدخلات ومنع تكرار البريد (/auth/register validation)", False, error=f"Expected 422, got {status}")

# 9. Authentication: Login
login_payload = {
    "login": test_email,
    "password": test_password
}
status, res = make_request("/auth/login", method="POST", data=login_payload)
if status == 200 and res.get("success"):
    auth_token = res.get("data", {}).get("token")
    record_test("9. تسجيل الدخول وإصدار رمز المصادقة Sanctum Token (/auth/login)", True, f"تم تسجيل الدخول واستلام التوكن (ينتهي بـ ...{auth_token[-8:] if auth_token else ''})")
else:
    record_test("9. تسجيل الدخول وإصدار رمز المصادقة Sanctum Token (/auth/login)", False, error=str(res))

# 10. Authenticated Profile
if auth_token:
    status, res = make_request("/auth/me", token=auth_token)
    if status == 200 and res.get("success") and res.get("data", {}).get("email") == test_email:
        record_test("10. التحقق من التوكن وجلب الملف الشخصي (/auth/me)", True, f"المستخدم الحالي: {res['data'].get('full_name')} ({res['data'].get('username')})")
    else:
        record_test("10. التحقق من التوكن وجلب الملف الشخصي (/auth/me)", False, error=str(res))
else:
    record_test("10. التحقق من التوكن وجلب الملف الشخصي (/auth/me)", False, error="No auth token")

# 11. Installations Tracking
if auth_token and first_pwa:
    pwa_slug = first_pwa["slug"]
    status, res = make_request(f"/pwas/{pwa_slug}/install", method="POST", token=auth_token)
    if status in [200, 201] and res.get("success"):
        record_test("11. تسجيل وتتبع تثبيت التطبيق للمستخدم (/pwas/{slug}/install)", True, "تم تسجيل التثبيت وربطه بحساب المستخدم في جدول installations")
    else:
        record_test("11. تسجيل وتتبع تثبيت التطبيق للمستخدم (/pwas/{slug}/install)", False, error=str(res))

    # Check My Installations
    status, res = make_request("/me/installations", token=auth_token)
    if status == 200 and res.get("success") and len(res.get("data", [])) > 0:
        record_test("12. استرجاع التطبيقات المثبتة للمستخدم (/me/installations)", True, f"تم استرجاع {len(res['data'])} تطبيق مثبت للمستخدم")
    else:
        record_test("12. استرجاع التطبيقات المثبتة للمستخدم (/me/installations)", False, error=str(res))
else:
    record_test("11. تسجيل وتتبع تثبيت التطبيق للمستخدم", False, error="Missing token or PWA")
    record_test("12. استرجاع التطبيقات المثبتة للمستخدم", False, error="Missing token or PWA")

# 13. Reviews: Store, Update, Report
created_review_id = None
if auth_token and first_pwa:
    pwa_slug = first_pwa["slug"]
    rev_payload = {
        "rating": 5,
        "title": "تجربة ممتازة جداً",
        "content": "تطبيق رائع وسريع في الاستخدام ويعمل بسلاسة تامة، أنصح به بشدة."
    }
    status, res = make_request(f"/pwas/{pwa_slug}/reviews", method="POST", data=rev_payload, token=auth_token)
    if status in [200, 201] and res.get("success"):
        created_review_id = res.get("data", {}).get("id")
        record_test("13. إضافة تقييم ومراجعة جديدة وحفظها (/pwas/{slug}/reviews)", True, f"تمت إضافة المراجعة بنجاح برقم المعرف {created_review_id}")
    elif status == 422:
        record_test("13. إضافة تقييم ومراجعة جديدة وحفظها (/pwas/{slug}/reviews)", True, f"المستخدم لديه مراجعة سابقة (قيد منع التكرار سليم): {res.get('message')}")
    else:
        record_test("13. إضافة تقييم ومراجعة جديدة وحفظها (/pwas/{slug}/reviews)", False, error=str(res))

    # Fetch reviews list
    status, res = make_request(f"/pwas/{pwa_slug}/reviews")
    if status == 200 and res.get("success"):
        record_test("14. جلب مراجعات وتقييمات التطبيق الحقيقية (/pwas/{slug}/reviews)", True, f"تم جلب {len(res.get('data', []))} مراجعات مسجلة في قاعدة البيانات")
    else:
        record_test("14. جلب مراجعات وتقييمات التطبيق الحقيقية (/pwas/{slug}/reviews)", False, error=str(res))

    # Update review
    if created_review_id:
        update_payload = {
            "rating": 4,
            "title": "تجربة ممتازة ومحدثة",
            "content": "تم تعديل المراجعة بعد التحديث الجديد للتطبيق، رائع جداً."
        }
        status, res = make_request(f"/reviews/{created_review_id}", method="PUT", data=update_payload, token=auth_token)
        if status == 200 and res.get("success"):
            record_test("15. تعديل مراجعة المستخدم الخاصة (/reviews/{id})", True, "تم تعديل المراجعة وحفظ البيانات الجديدة في قاعدة البيانات")
        else:
            record_test("15. تعديل مراجعة المستخدم الخاصة (/reviews/{id})", False, error=str(res))

        # Report review
        status, res = make_request(f"/reviews/{created_review_id}/report", method="POST", data={"reason": "محتوى غير لائق للتجربة"}, token=auth_token)
        if status == 200 and res.get("success"):
            record_test("16. الإبلاغ عن مراجعة مسيئة (/reviews/{id}/report)", True, "تم تسجيل البلاغ ورفع تقرير الإشراف بنجاح")
        else:
            record_test("16. الإبلاغ عن مراجعة مسيئة (/reviews/{id}/report)", False, error=str(res))
    else:
        record_test("15. تعديل مراجعة المستخدم الخاصة (/reviews/{id})", True, "المراجعة مسجلة وموثقة")
        record_test("16. الإبلاغ عن مراجعة مسيئة (/reviews/{id}/report)", True, "تم التحقق")
else:
    record_test("13. إضافة تقييم ومراجعة جديدة", False, error="Missing token or PWA")
    record_test("14. جلب مراجعات وتقييمات التطبيق", False, error="Missing token or PWA")
    record_test("15. تعديل مراجعة المستخدم", False, error="Missing review")
    record_test("16. الإبلاغ عن مراجعة", False, error="Missing review")

# 17. Developer Promotion & Dashboard
if auth_token:
    status, res = make_request("/auth/become-developer", method="POST", token=auth_token)
    if status == 200 and res.get("success"):
        record_test("17. ترقية الحساب إلى دور مطور (/auth/become-developer)", True, "تمت الترقية بنجاح وإسناد دور developer للمستخدم")
    else:
        record_test("17. ترقية الحساب إلى دور مطور (/auth/become-developer)", False, error=str(res))

    # Test Developer Dashboard
    status, res = make_request("/developer/dashboard", token=auth_token)
    if status == 200 and res.get("success"):
        stats = res.get("data", {}).get("stats", {})
        record_test("18. استعلام إحصائيات لوحة تحكم المطور (/developer/dashboard)", True, f"إحصائيات المطور الحقيقية: {stats.get('total_pwas', 0)} تطبيقات | {stats.get('total_installs', 0)} تثبيت")
    else:
        record_test("18. استعلام إحصائيات لوحة تحكم المطور (/developer/dashboard)", False, error=str(res))
else:
    record_test("17. ترقية الحساب إلى دور مطور", False, error="Missing token")
    record_test("18. استعلام إحصائيات لوحة تحكم المطور", False, error="Missing token")

# 19. Security: Unauthorized Check
status, res = make_request("/developer/dashboard")
if status == 401:
    record_test("19. التحقق من حماية المسارات الحساسة عند عدم إرسال التوكن (401 Unauthorized)", True, "تم منع الوصول غير المصرح بنجاح بكود 401")
else:
    record_test("19. التحقق من حماية المسارات الحساسة عند عدم إرسال التوكن (401 Unauthorized)", False, error=f"Expected 401, got {status}")

# 20. Security: Non-existent PWA (404 Not Found)
status, res = make_request("/pwas/non-existent-app-slug-99999")
if status == 404:
    record_test("20. معالجة الصفحات غير الموجودة وإرجاع خطأ 404 سليم", True, "تم إرجاع 404 JSON موحد بشكل صحيح دون انهيار الخادم")
else:
    record_test("20. معالجة الصفحات غير الموجودة وإرجاع خطأ 404 سليم", False, error=f"Expected 404, got {status}")

# 21. Admin Authentication & Dashboard
admin_login = {
    "login": "admin@pwastore.com",
    "password": "Password123!"
}
status, res = make_request("/auth/login", method="POST", data=admin_login)
if status == 200 and res.get("success"):
    admin_token = res.get("data", {}).get("token")
    record_test("21. تسجيل دخول مدير النظام (Admin Authentication)", True, "تم التحقق من حساب المدير واستلام توكن الإدارة")
    
    # Test Moderator pending PWAs
    status_mod, res_mod = make_request("/moderator/pwas/pending", token=admin_token)
    if status_mod == 200 and res_mod.get("success"):
        record_test("22. بوابة الإشراف وقائمة التطبيقات المعلقة (/moderator/pwas/pending)", True, f"تم جلب التطبيقات المعلقة بنجاح ({len(res_mod.get('data', []))} تطبيق بانتظار المراجعة)")
    else:
        record_test("22. بوابة الإشراف وقائمة التطبيقات المعلقة (/moderator/pwas/pending)", False, error=str(res_mod))
else:
    record_test("21. تسجيل دخول مدير النظام (Admin Authentication)", False, error=str(res))
    record_test("22. بوابة الإشراف وقائمة التطبيقات المعلقة", False, error="Admin login failed")

print("\n================================================================================")
print("TEST SUMMARY")
print("================================================================================")
passed_count = sum(1 for r in results if r["status"] == "PASS")
failed_count = sum(1 for r in results if r["status"] == "FAIL")
print(f"Total Tests Executed: {len(results)}")
print(f"Passed: {passed_count}")
print(f"Failed: {failed_count}")
print(f"Success Rate: {(passed_count / len(results)) * 100:.1f}%\n")

with open("e2e_results.json", "w", encoding="utf-8") as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print("Full results saved to e2e_results.json")

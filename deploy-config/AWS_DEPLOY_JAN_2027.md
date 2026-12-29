# AWS deployment: January 2027 visibility release

For the developer who manages the S3 bucket and CloudFront distribution for www.springvalleydentistry.com.

Uploading the files is not enough. Steps 2 to 4 fix problems that can only be fixed in AWS.

## 1. Upload the site files

First copy the current bucket, so it can be put back exactly as it was. Save the copy **outside** the site folder (note the `../`), or the next command will publish it:

```
aws s3 sync s3://YOUR-BUCKET ../backup-before-jan-2027
```

Then upload the website only. Leave out repository files:

```
aws s3 sync . s3://YOUR-BUCKET --delete \
  --exclude ".git/*" --exclude ".gitattributes" --exclude "*.md" \
  --exclude "build.py" --exclude "templates/*" --exclude "deploy-config/*" --exclude ".nojekyll" --exclude "backup-*/*"
```

`--delete` does not remove files that match an `--exclude` rule. If `build.py`, `templates/`, `deploy-config/` or `*.md` files from an earlier upload are already in the bucket, delete them by hand.

Before you run it with `--delete`, run it once with `--dryrun` and check that nothing outside this site (for example, stored contact form messages) is in the same bucket.

## 2. Add the redirect function

File: `deploy-config/svd-cloudfront-function.js`

1. In CloudFront, open **Functions** and create `svd-redirects` with runtime `cloudfront-js-2.0`.
2. Paste the file, save, test, and publish.
3. Associate it with the default behavior, event type **Viewer request**.

`/es/` already returns the Spanish home page, so the distribution may already have a viewer-request function. CloudFront allows only one per behavior. If there is one, merge the two.

## 3. Make addresses without "www" work

Today `https://springvalleydentistry.com/` redirects correctly, but inner pages such as `https://springvalleydentistry.com/contact.html` do not load.

1. Find what answers for `springvalleydentistry.com`: a registrar forward, a second S3 bucket, or a second distribution.
2. Add `springvalleydentistry.com` as an alternate domain name on the main distribution. The ACM certificate in us-east-1 must cover both names.
3. Point the DNS record for `springvalleydentistry.com` at the distribution (Route 53 alias, or ALIAS/ANAME elsewhere). Do not change the MX or TXT records, or office email will stop.

The function in step 2 then sends every page to the same page on www.

## 4. Show the real "page not found" page

Missing pages return a bare 403 error. In CloudFront, open **Error pages** and create two custom responses:

| Origin error | Response page | Response code |
|---|---|---|
| 403 | `/404.html` | 404 |
| 404 | `/404.html` | 404 |

If the contact form API or anything else runs through this same distribution, check that its 403 responses are not affected.

## 5. Clear the cache

Create a CloudFront invalidation for `/*`.

## 6. Check it

```
curl -sI https://springvalleydentistry.com/contact.html        # 301 to https://www.springvalleydentistry.com/contact.html
curl -sI https://www.springvalleydentistry.com/es              # 301 to /es/index.html
curl -sI https://www.springvalleydentistry.com/Default.aspx    # 301 to /
curl -sI https://www.springvalleydentistry.com/blog-gum-health.html   # 301 to /gum-disease-treatment.html
curl -sI https://www.springvalleydentistry.com/no-such-page.html      # 404
curl -s  https://www.springvalleydentistry.com/data/reviews.json | head -8   # 4.9 and 225
```

Then send one test message from `/contact.html` and one from `/es/contacto.html`, and confirm the office receives both. Also finish the Smile Planner on `/smile-planner.html`, enter an email under "Want this plan in writing?", and confirm the office receives it.

## Optional: security headers

`cloudfront-response-headers-policy.json` was corrected in this release. The earlier version would have blocked the symptom checker and Smile Planner, and still listed the retired form service. Its content policy is report-only and has no reporting address. Before enforcing it, open the main pages, the contact forms and both tools with the browser console open, and look for Content-Security-Policy messages. Create it with `aws cloudfront create-response-headers-policy --response-headers-policy-config file://deploy-config/cloudfront-response-headers-policy.json`, then attach it to the default behavior.

## Rollback

Upload the backup from step 1 (or the previous release from Git commit `24b186a`), then invalidate `/*`.

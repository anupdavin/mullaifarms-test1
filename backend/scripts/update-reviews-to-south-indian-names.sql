-- Update existing reviews to South Indian names
-- Run this script if you have existing reviews in the database

UPDATE reviews 
SET customer_name = 'Priya Lakshmi',
    customer_email = 'priya.lakshmi@example.com'
WHERE customer_name = 'M. Whittaker' OR customer_name LIKE '%Whittaker%';

UPDATE reviews 
SET customer_name = 'Arjun Reddy',
    customer_email = 'arjun.reddy@example.com'
WHERE customer_name = 'Darren';

UPDATE reviews 
SET customer_name = 'Karthik Iyer',
    customer_email = 'karthik.iyer@example.com'
WHERE customer_name = 'Roy Koh' OR customer_name LIKE '%Koh%' AND customer_name LIKE 'Roy%';

UPDATE reviews 
SET customer_name = 'Meera Nair',
    customer_email = 'meera.nair@example.com'
WHERE customer_name = 'Charmaine Koh' OR customer_name LIKE '%Koh%' AND customer_name LIKE 'Charmaine%';

UPDATE reviews 
SET customer_name = 'Suresh Menon',
    customer_email = 'suresh.menon@example.com'
WHERE customer_name = 'PingTing Ong' OR customer_name LIKE '%Ong%';

-- Add more South Indian names for any additional reviews
UPDATE reviews 
SET customer_name = CASE 
    WHEN customer_name NOT IN ('Priya Lakshmi', 'Arjun Reddy', 'Karthik Iyer', 'Meera Nair', 'Suresh Menon') 
    THEN CASE (ROW_NUMBER() OVER ()) % 5
        WHEN 0 THEN 'Divya Krishnan'
        WHEN 1 THEN 'Ravi Shankar'
        WHEN 2 THEN 'Anjali Venkatesh'
        WHEN 3 THEN 'Vikram Subramanian'
        WHEN 4 THEN 'Lakshmi Raman'
    END
    ELSE customer_name
END
WHERE customer_name NOT IN ('Priya Lakshmi', 'Arjun Reddy', 'Karthik Iyer', 'Meera Nair', 'Suresh Menon');

